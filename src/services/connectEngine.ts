import type {
  ConnectedPlatform,
  CourseDocument,
  DiscoveredResource,
  ExerciseItem,
  GapAnalysisReport,
  ResourcePriority,
  SourceComparisonResult,
  SubjectName,
} from '../types';
import { detectSubject } from './courseImporter';

const CORE_CONCOURS_SUBJECTS: SubjectName[] = [
  'Droit et institutions',
  'Mathématiques',
  'Français',
  'Économie',
  'Logique',
];

const SECONDARY_CONCOURS_SUBJECTS: SubjectName[] = [
  'Culture générale',
  'Histoire',
  'Géographie',
];

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 4)
  );
}

export function computeSimilarityPercent(aText: string, bText: string): number {
  const a = tokenize(aText);
  const b = tokenize(bText);
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const t of a) {
    if (b.has(t)) inter++;
  }
  const union = a.size + b.size - inter;
  return union > 0 ? Math.round((inter / union) * 100) : 0;
}

export function classifyResourcePriority(
  subject: SubjectName,
  kind: DiscoveredResource['kind'],
  title: string
): { priority: ResourcePriority; reason: string } {
  const lower = title.toLowerCase();
  const isCoreSubject = CORE_CONCOURS_SUBJECTS.includes(subject);
  const isExamMaterial =
    kind === 'corrige' ||
    kind === 'exercice' ||
    /annale|sujet|concours|fondament|budget|constitution|equation|pourcentage/.test(lower);

  if (isCoreSubject || isExamMaterial) {
    return {
      priority: 1,
      reason: 'Indispensable pour le concours (épreuve majeure ou sujet/corrigé type)',
    };
  }
  if (SECONDARY_CONCOURS_SUBJECTS.includes(subject) || kind === 'fiche' || kind === 'cours') {
    return {
      priority: 2,
      reason: 'Important pour renforcer les connaissances générales et la méthodologie',
    };
  }
  return {
    priority: 3,
    reason: 'Complémentaire pour approfondir un chapitre spécifique',
  };
}

export function runPedagogicalScanner(
  platforms: ConnectedPlatform[],
  existingCourses: CourseDocument[]
): ConnectedPlatform[] {
  return platforms.map((platform) => {
    const updatedResources = platform.resources.map((res) => {
      const subject = detectSubject(`${res.title} ${res.snippet || ''}`, res.url);
      const { priority, reason } = classifyResourcePriority(subject, res.kind, res.title);

      // Detect similarity against existing library WITHOUT deleting anything
      let bestMatchCourse: CourseDocument | undefined;
      let bestSim = 0;
      for (const c of existingCourses) {
        const sim = computeSimilarityPercent(
          `${res.title} ${res.snippet || ''}`,
          `${c.title} ${c.chapter} ${c.rawText.slice(0, 600)}`
        );
        if (sim > bestSim) {
          bestSim = sim;
          bestMatchCourse = c;
        }
      }

      const alreadyImported = existingCourses.some(
        (c) => c.sourceUrl && c.sourceUrl === res.url
      );

      return {
        ...res,
        subject,
        priority,
        priorityReason: reason,
        similarToCourseId: bestSim >= 28 ? bestMatchCourse?.id : undefined,
        similarToTitle: bestSim >= 28 ? bestMatchCourse?.title : undefined,
        similarityPercent: bestSim >= 28 ? bestSim : undefined,
        imported: res.imported || alreadyImported,
      };
    });

    // Sort P1 -> P2 -> P3
    updatedResources.sort((a, b) => a.priority - b.priority);

    const detectedSubjects = Array.from(
      new Set(updatedResources.map((r) => r.subject))
    ) as SubjectName[];

    return {
      ...platform,
      detectedSubjects,
      resources: updatedResources,
    };
  });
}

export function identifyCurriculumGaps(
  courses: CourseDocument[],
  exercises: ExerciseItem[],
  platforms: ConnectedPlatform[]
): GapAnalysisReport {
  const allSubjects: SubjectName[] = [
    ...CORE_CONCOURS_SUBJECTS,
    ...SECONDARY_CONCOURS_SUBJECTS,
  ];

  const presentSubjects = new Set(courses.map((c) => c.subject));
  const missingSubjects = allSubjects.filter((s) => !presentSubjects.has(s));

  const missingChapters: { subject: SubjectName; recommendation: string }[] = [];

  for (const subj of allSubjects) {
    const subjCourses = courses.filter((c) => c.subject === subj);
    const subjExercises = exercises.filter((e) => e.subject === subj);

    if (subjCourses.length === 0) {
      missingChapters.push({
        subject: subj,
        recommendation: `Aucun cours importé en ${subj}. Recherche des supports prioritaires sur tes plateformes connectées.`,
      });
    } else if (subjExercises.length < 2) {
      missingChapters.push({
        subject: subj,
        recommendation: `Seulement ${subjExercises.length} exercice(s) en ${subj}. Ajoute des annales ou QCM pour valider la pratique.`,
      });
    }
  }

  // Check discovered-but-not-yet-imported P1 resources
  const pendingP1 = platforms.flatMap((p) =>
    p.resources.filter((r) => !r.imported && r.priority === 1)
  );
  if (pendingP1.length > 0) {
    missingChapters.unshift({
      subject: pendingP1[0].subject,
      recommendation: `${pendingP1.length} ressource(s) PRIORITÉ 1 détectée(s) sur tes portails restent à importer hors ligne.`,
    });
  }

  const unlinkedExercisesCount = exercises.filter((e) => !e.courseId).length;

  const subjectMasteryMap = new Map<SubjectName, { sum: number; count: number }>();
  for (const c of courses) {
    const cur = subjectMasteryMap.get(c.subject) || { sum: 0, count: 0 };
    cur.sum += c.mastery;
    cur.count += 1;
    subjectMasteryMap.set(c.subject, cur);
  }
  const lowMasterySubjects = Array.from(subjectMasteryMap.entries())
    .map(([subject, v]) => ({ subject, mastery: Math.round(v.sum / v.count) }))
    .filter((x) => x.mastery < 60)
    .sort((a, b) => a.mastery - b.mastery);

  const j10ReadinessSummary =
    missingSubjects.length === 0 && pendingP1.length === 0
      ? 'Couverture complète des 8 matières du concours. Concentre les 10 jours sur la maîtrise des notions faibles et les concours blancs.'
      : `${missingSubjects.length} matière(s) sans support et ${pendingP1.length} ressource(s) Priorité 1 en attente d’importation avant le sprint J-10.`;

  return {
    missingSubjects,
    missingChapters,
    unlinkedExercisesCount,
    lowMasterySubjects,
    j10ReadinessSummary,
  };
}

export async function compareSourcesForSubject(
  subject: SubjectName,
  courses: CourseDocument[],
  canUseGeminiOnline: boolean
): Promise<SourceComparisonResult | null> {
  const matching = courses.filter((c) => c.subject === subject);
  if (matching.length < 2) return null;

  const sources = matching.map((c) => ({
    courseId: c.id,
    title: c.title,
    sourceLabel: c.sourceLabel,
    keyPoints: c.sections
      .filter((s) => s.type === 'paragraph' || s.type === 'chapter' || s.type === 'formula')
      .slice(0, 4)
      .map((s) => s.content.slice(0, 220)),
    officialAnswers: c.officialAnswerKeys.map((k) => `[${c.sourceLabel}] ${k}`),
  }));

  if (canUseGeminiOnline) {
    try {
      const res = await fetch('/api/connect/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: subject,
          sources: matching.map((c) => ({
            title: c.title,
            sourceLabel: c.sourceLabel,
            excerpt: c.rawText,
            officialAnswers: c.officialAnswerKeys,
          })),
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          data: {
            complementaryInsights: string[];
            differencesDetected: string[];
            consolidatedSynthesis: string;
          };
        };
        return {
          theme: `Synthèse multi-sources : ${subject}`,
          subject,
          sources,
          complementaryInsights: json.data.complementaryInsights,
          differencesDetected: json.data.differencesDetected,
          consolidatedSynthesis: json.data.consolidatedSynthesis,
        };
      }
    } catch {
      // Fallback transparently to deterministic offline comparison
    }
  }

  // Deterministic Offline Comparison & Synthesis (never mixes official answer keys without attribution)
  const tokenSets = matching.map((c) => tokenize(c.rawText));
  const complementaryInsights: string[] = [];
  const differencesDetected: string[] = [];

  for (let i = 0; i < matching.length; i++) {
    const src = matching[i];
    const otherTokens = new Set<string>();
    tokenSets.forEach((set, j) => {
      if (i !== j) set.forEach((t) => otherTokens.add(t));
    });

    const uniqueTerms = Array.from(tokenSets[i]).filter((t) => !otherTokens.has(t)).slice(0, 6);
    complementaryInsights.push(
      `Source « ${src.sourceLabel} » (${src.title}) apporte ${src.sections.length} section(s)` +
        (uniqueTerms.length > 0
          ? ` et des notions spécifiques : ${uniqueTerms.join(', ')}.`
          : '.')
    );

    if (src.officialAnswerKeys.length > 0) {
      differencesDetected.push(
        `Corrigés officiels propres à « ${src.sourceLabel} » : ${src.officialAnswerKeys.length} élément(s) conservé(s) séparément.`
      );
    } else {
      differencesDetected.push(
        `La source « ${src.sourceLabel} » ne comporte pas de corrigé officiel annexé.`
      );
    }
  }

  const consolidatedSynthesis = matching
    .map(
      (m) =>
        `• Selon ${m.sourceLabel} (« ${m.title} ») : ${m.sections[0]?.content.slice(0, 190) || m.rawText.slice(0, 190)}`
    )
    .join('\n\n');

  return {
    theme: `Comparaison multi-sources : ${subject}`,
    subject,
    sources,
    complementaryInsights,
    differencesDetected,
    consolidatedSynthesis,
  };
}

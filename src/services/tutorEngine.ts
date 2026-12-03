import type { CourseDocument, ExplanationLevel, TutorMessage } from '../types';

export interface TutorRequest {
  question: string;
  course?: CourseDocument;
  level: ExplanationLevel;
  includeMalagasy: boolean;
  exerciseMode: boolean;
  allowDirectAnswer: boolean;
  canUseGeminiOnline: boolean;
}

function findBestCourseExcerpts(course: CourseDocument | undefined, query: string): string[] {
  if (!course) return [];
  const words = query
    .toLowerCase()
    .split(/[^a-zà-ÿ0-9]+/)
    .filter((w) => w.length >= 3);

  const scored = course.sections.map((sec) => {
    const text = `${sec.title || ''} ${sec.content}`.toLowerCase();
    let score = 0;
    for (const w of words) {
      if (text.includes(w)) score += 2;
    }
    if (sec.type === 'formula' || sec.type === 'chapter') score += 1;
    return { sec, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored
    .slice(0, 3)
    .filter((s) => s.score > 0 || course.sections.length <= 3)
    .map((s) => (s.sec.title ? `${s.sec.title} : ${s.sec.content}` : s.sec.content));
}

function tryOfflineMathDecomposition(query: string): { steps: string[]; alternative: string } | null {
  // Detect simple arithmetic or percentage expressions like "20% de 50000" or "120 / 15"
  const pctMatch = query.match(/(\d+(?:[.,]\d+)?)\s*%\s*(?:de|sur|d')\s*(\d+(?:[.,]\d+)?)/i);
  if (pctMatch) {
    const rate = parseFloat(pctMatch[1].replace(',', '.'));
    const base = parseFloat(pctMatch[2].replace(',', '.'));
    const result = (base * rate) / 100;
    return {
      steps: [
        `1. Identifier la valeur totale : ${base} et le taux : ${rate} %.`,
        `2. Transformer le pourcentage en fraction sur 100 : ${rate} / 100 = ${(rate / 100).toFixed(4).replace(/\.?0+$/, '')}.`,
        `3. Multiplier la base par le taux : ${base} × ${rate} / 100 = ${result}.`,
      ],
      alternative: `Passage par 10% : 10% de ${base} vaut ${base / 10}, puis adapte proportionnellement pour obtenir ${rate}%.`,
    };
  }

  const exprMatch = query.match(/(\d+(?:[.,]\d+)?)\s*([+\-*/×÷])\s*(\d+(?:[.,]\d+)?)/);
  if (exprMatch) {
    const a = parseFloat(exprMatch[1].replace(',', '.'));
    const op = exprMatch[2];
    const b = parseFloat(exprMatch[3].replace(',', '.'));
    let res = 0;
    let opLabel = '';
    if (op === '+') {
      res = a + b;
      opLabel = 'addition';
    } else if (op === '-') {
      res = a - b;
      opLabel = 'soustraction';
    } else if (op === '*' || op === '×') {
      res = a * b;
      opLabel = 'multiplication';
    } else if ((op === '/' || op === '÷') && b !== 0) {
      res = a / b;
      opLabel = 'division';
    }
    return {
      steps: [
        `1. Opération identifiée : ${opLabel} entre ${a} et ${b}.`,
        `2. Calcul posé étape par étape : ${a} ${op} ${b}.`,
        `3. Résultat obtenu : ${Number.isInteger(res) ? res : res.toFixed(2)}.`,
      ],
      alternative: 'Vérifie toujours l’ordre de grandeur mentalement avant de valider un calcul de concours.',
    };
  }
  return null;
}

export async function askIntelligentTutor(req: TutorRequest): Promise<TutorMessage> {
  if (req.canUseGeminiOnline) {
    try {
      const res = await fetch('/api/tutor/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseTitle: req.course?.title,
          courseContent: req.course?.rawText,
          question: req.question,
          level: req.level,
          includeMalagasy: req.includeMalagasy,
          exerciseMode: req.exerciseMode,
          allowDirectAnswer: req.allowDirectAnswer,
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          data: {
            explanationFr: string;
            simpleReformulation: string;
            explanationMg?: string;
            concreteExample: string;
            stepByStep: string[];
            alternativeMethod?: string;
            sourcedFromCourse: boolean;
            comprehensionCheck?: string;
          };
        };
        return {
          id: `msg-${Date.now()}`,
          role: 'tutor',
          content: json.data.explanationFr,
          simpleReformulation: json.data.simpleReformulation,
          malagasyNote: req.includeMalagasy ? json.data.explanationMg : undefined,
          concreteExample: json.data.concreteExample,
          stepByStep: json.data.stepByStep,
          alternativeMethod: json.data.alternativeMethod,
          comprehensionCheck: json.data.comprehensionCheck,
          sourcedFromCourse: json.data.sourcedFromCourse,
          sourceLabel: json.data.sourcedFromCourse
            ? `Appuyé sur le cours : ${req.course?.title || 'Support importé'}`
            : 'Complément pédagogique hors support importé (IA Gemini)',
          timestamp: Date.now(),
        };
      }
    } catch {
      // Graceful automatic switch to offline professor engine
    }
  }

  // OFFLINE PEDAGOGICAL ENGINE (works 100% in Airplane Mode)
  const excerpts = findBestCourseExcerpts(req.course, req.question);
  const sourcedFromCourse = excerpts.length > 0;
  const mathSolved = tryOfflineMathDecomposition(req.question);

  if (req.exerciseMode && !req.allowDirectAnswer) {
    return {
      id: `msg-${Date.now()}`,
      role: 'tutor',
      content:
        'Mode réflexion guidée (hors ligne) : avant de te donner la solution, identifions ensemble la règle applicable. ' +
        (sourcedFromCourse
          ? `Dans le cours « ${req.course?.title} », relis cet indice : ${excerpts[0].slice(0, 220)}`
          : 'Décompose d’abord les données connues de l’énoncé et identifie ce que la question cherche exactement.'),
      simpleReformulation:
        'Ne cherche pas la réponse finale tout de suite : demande-toi quelle définition ou formule relie les mots clés de la question.',
      malagasyNote: req.includeMalagasy
        ? 'Aza maika hitady ny valiny farany : fantaro aloha ny fitsipika na ny raikipohy (formule) mifandray amin’ny fanontaniana.'
        : undefined,
      stepByStep: [
        '1. Souligne les mots ou nombres clés dans l’énoncé.',
        '2. Vérifie les conditions (ex : unité, accord grammatical, compétence juridique).',
        '3. Écris une première proposition puis clique sur « Demander la correction » si tu es bloqué.',
      ],
      comprehensionCheck: 'Quelle est selon toi la notion principale testée par cet exercice ?',
      sourcedFromCourse,
      sourceLabel: sourcedFromCourse
        ? `Extrait du cours local : ${req.course?.title}`
        : 'Méthode pédagogique hors ligne (hors document)',
      timestamp: Date.now(),
    };
  }

  const levelPrefix =
    req.level === 'debutant'
      ? 'Explication niveau Débutant (hors ligne) : '
      : req.level === 'avance'
        ? 'Analyse niveau Concours Avancé (hors ligne) : '
        : 'Explication structurée niveau Intermédiaire (hors ligne) : ';

  const baseExplanation = sourcedFromCourse
    ? `${levelPrefix}D’après votre support « ${req.course?.title} », voici l’essentiel à maîtriser :\n${excerpts.join('\n\n')}`
    : mathSolved
      ? `${levelPrefix}Voici la décomposition mathématique étape par étape de votre calcul.`
      : `${levelPrefix}Cette notion précise n’apparaît pas mot pour mot dans les extraits sélectionnés. En mode hors ligne, voici la démarche de méthode générale pour y répondre rigoureusement.`;

  const malagasyFallback =
    req.course?.malagasyKeyNote ||
    'Fanazavana amin’ny teny malagasy : vakio tsikelikely ny lesona, raiso an-tsoratra ny hevi-dehibe, ary manaova fampiharana mba hahazoana antoka fa azonao tsara.';

  return {
    id: `msg-${Date.now()}`,
    role: 'tutor',
    content: baseExplanation,
    simpleReformulation:
      req.level === 'debutant'
        ? 'En mots simples : retiens d’abord la définition centrale, puis vérifie toujours avec un petit exemple concret.'
        : 'En résumé clair : identifie le principe directeur, applique la règle exacte, puis contrôle les pièges classiques.',
    malagasyNote: req.includeMalagasy ? malagasyFallback : undefined,
    concreteExample:
      sourcedFromCourse && req.course?.officialAnswerKeys[0]
        ? `Repère clé du document : ${req.course.officialAnswerKeys[0]}`
        : 'Exemple type concours : toujours justifier la réponse par un texte, une règle grammaticale ou un calcul posé.',
    stepByStep: mathSolved
      ? mathSolved.steps
      : [
          '1. Identifier la notion exacte et son domaine (' + (req.course?.subject || 'Général') + ').',
          '2. Mobiliser la définition ou la formule du cours sans extrapolation.',
          '3. Vérifier la cohérence et formuler une réponse structurée.',
        ],
    alternativeMethod: mathSolved
      ? mathSolved.alternative
      : 'Astuce de mémorisation : résume la notion en une phrase de 15 mots puis écoute-la en mode Lecture Audio.',
    comprehensionCheck: sourcedFromCourse
      ? `Peux-tu reformuler avec tes propres mots le point clé de « ${req.course?.chapter} » ?`
      : 'Souhaites-tu générer un quiz rapide sur ce chapitre ?',
    sourcedFromCourse,
    sourceLabel: sourcedFromCourse
      ? `Source : cours local « ${req.course?.title} »`
      : 'Guidance pédagogique hors ligne (non attribuée au document)',
    timestamp: Date.now(),
  };
}

export function evaluateStudentAnswerOffline(params: {
  expected: string;
  studentAnswer: string;
  commonPitfall: string;
  detailedExplanation: string;
}): { isCorrect: boolean; score: number; detectedErrors: string[]; feedback: string } {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

  const exp = norm(params.expected);
  const stu = norm(params.studentAnswer);

  if (!stu) {
    return {
      isCorrect: false,
      score: 0,
      detectedErrors: ['Aucune réponse saisie.'],
      feedback: 'Prends le temps d’écrire une réponse avant de consulter la correction.',
    };
  }

  if (stu === exp) {
    return {
      isCorrect: true,
      score: 100,
      detectedErrors: [],
      feedback: 'Excellente réponse ! Exactitude complète.',
    };
  }

  // Numeric comparison tolerance
  const numExp = parseFloat(exp.replace(/[^0-9.-]/g, ''));
  const numStu = parseFloat(stu.replace(/[^0-9.-]/g, ''));
  if (!Number.isNaN(numExp) && !Number.isNaN(numStu) && /^\d/.test(exp)) {
    const diff = Math.abs(numExp - numStu);
    if (diff < 0.01) {
      return {
        isCorrect: true,
        score: 100,
        detectedErrors: [],
        feedback: 'Valeur numérique exacte !',
      };
    }
    return {
      isCorrect: false,
      score: 20,
      detectedErrors: [`Écart numérique détecté (ta réponse : ${params.studentAnswer}, attendu : ${params.expected}).`, params.commonPitfall],
      feedback: `Attention au calcul : ${params.detailedExplanation}`,
    };
  }

  // Keyword overlap for open questions / dissertations
  const expTokens = exp.split(/[^a-z0-9]+/).filter((w) => w.length >= 4);
  const matched = expTokens.filter((t) => stu.includes(t));
  const ratio = expTokens.length > 0 ? matched.length / expTokens.length : 0;

  if (ratio >= 0.6) {
    return {
      isCorrect: true,
      score: Math.round(70 + ratio * 30),
      detectedErrors: ratio < 0.9 ? ['Quelques mots-clés de précision manquent par rapport au corrigé type.'] : [],
      feedback: 'Bonne maîtrise de l’idée principale. Compare avec le corrigé détaillé pour perfectionner ta formulation.',
    };
  }

  return {
    isCorrect: false,
    score: Math.round(ratio * 50),
    detectedErrors: [
      'Notions attendues absentes ou imprécises dans ta réponse.',
      params.commonPitfall,
    ],
    feedback: `Réponse incomplète ou incorrecte. ${params.detailedExplanation}`,
  };
}

import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type {
  CourseDocument,
  CourseSection,
  CourseSummary,
  ExerciseItem,
  SpacedRepetitionCard,
  SubjectName,
} from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ImportResult {
  course: CourseDocument;
  extractedExercises: ExerciseItem[];
  summary: CourseSummary;
  srsCard: SpacedRepetitionCard;
  warnings: string[];
}

export function detectSubject(text: string, filename = ''): SubjectName {
  const sample = `${filename} ${text.slice(0, 3000)}`.toLowerCase();
  const scores: Record<SubjectName, number> = {
    Mathématiques: 0,
    Français: 0,
    'Droit et institutions': 0,
    Économie: 0,
    Histoire: 0,
    Géographie: 0,
    'Culture générale': 0,
    Logique: 0,
    Autres: 0,
  };

  const rules: [SubjectName, RegExp][] = [
    ['Mathématiques', /\b(équation|proportionnalit|pourcentage|fraction|aire|volume|vitesse|progression|géométrie|règle de trois|calcul|math)\b/g],
    ['Droit et institutions', /\b(constitution|loi|décret|collectivité|décentralisation|déconcentration|assemblée|sénat|hcc|juridiction|administratif|état)\b/g],
    ['Français', /\b(grammaire|orthographe|participe passé|syntaxe|note de synthèse|dissertation|conjugaison|rédaction|français)\b/g],
    ['Économie', /\b(pib|inflation|budget|loi de finances|croissance|monnaie|marché|fiscalité|économi)\b/g],
    ['Histoire', /\b(indépendance|république|1947|1958|1960|histoire|royaume|colonisation|mouvement)\b/g],
    ['Géographie', /\b(superficie|climat|relief|régions|population|fleuve|tsaratanana|géographi)\b/g],
    ['Logique', /\b(syllogisme|suite logique|psychotechnique|raisonnement déductif|intrus|analogie|logique)\b/g],
    ['Culture générale', /\b(gouvernance|service public|citoyenneté|numérique|développement|culture générale)\b/g],
  ];

  for (const [subj, regex] of rules) {
    const matches = sample.match(regex);
    if (matches) scores[subj] += matches.length;
  }

  let best: SubjectName = 'Autres';
  let max = 0;
  (Object.keys(scores) as SubjectName[]).forEach((k) => {
    if (scores[k] > max) {
      max = scores[k];
      best = k;
    }
  });
  return best;
}

function detectCourseType(text: string, filename = ''): CourseDocument['courseType'] {
  const s = `${filename} ${text.slice(0, 1000)}`.toLowerCase();
  if (/annale|sujet|concours|session\s+20/.test(s)) return 'annale';
  if (/fiche|résumé|mémento|synthèse/.test(s)) return 'fiche';
  if (/exercice|travaux dirigés|\btd\b|qcm/.test(s)) return 'td';
  return 'cours';
}

export async function extractTextFromPDF(file: File): Promise<{ text: string; pageCount: number; needsOcrHint: boolean }> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;
  const pages: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const lines: string[] = [];
    let currentY: number | null = null;
    let currentLine = '';

    for (const item of content.items) {
      if ('str' in item) {
        const y = Math.round((item.transform?.[5] ?? 0) / 4) * 4;
        if (currentY !== null && Math.abs(y - currentY) > 4) {
          if (currentLine.trim()) lines.push(currentLine.trim());
          currentLine = item.str;
        } else {
          currentLine += (currentLine && !currentLine.endsWith(' ') ? ' ' : '') + item.str;
        }
        currentY = y;
      }
    }
    if (currentLine.trim()) lines.push(currentLine.trim());
    pages.push(lines.join('\n'));
  }

  const fullText = pages.join('\n\n').trim();
  return {
    text: fullText,
    pageCount: pdf.numPages,
    needsOcrHint: fullText.length < 40 && pdf.numPages > 0,
  };
}

export async function extractTextWithOCR(
  file: File,
  canUseOnlineGemini: boolean
): Promise<{ text: string; method: 'gemini_ocr' | 'tesseract_offline' }> {
  if (canUseOnlineGemini) {
    try {
      const base64 = await fileToBase64(file);
      const res = await fetch('/api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, mimeType: file.type || 'image/png' }),
      });
      if (res.ok) {
        const data = (await res.json()) as { text?: string };
        if (data.text && data.text.trim().length > 0) {
          return { text: data.text.trim(), method: 'gemini_ocr' };
        }
      }
    } catch {
      // Fallback transparently to local Tesseract OCR
    }
  }

  const { createWorker } = await import('tesseract.js');
  const worker = await createWorker('fra');
  try {
    const {
      data: { text },
    } = await worker.recognize(file);
    return { text: text.trim(), method: 'tesseract_offline' };
  } finally {
    await worker.terminate();
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function parseRawTextToCourse(params: {
  rawText: string;
  title?: string;
  sourceType: CourseDocument['sourceType'];
  sourceLabel: string;
  subjectOverride?: SubjectName;
}): ImportResult {
  const warnings: string[] = [];
  const cleanText = params.rawText.replace(/\r\n/g, '\n').trim();
  const lines = cleanText.split('\n').map((l) => l.trim()).filter(Boolean);

  if (lines.length === 0) {
    throw new Error('Aucun texte exploitable détecté dans ce document.');
  }

  const detectedSubject = params.subjectOverride || detectSubject(cleanText, params.title || params.sourceLabel);
  const courseType = detectCourseType(cleanText, params.title || params.sourceLabel);

  const inferredTitle =
    params.title?.trim() ||
    lines.find((l) => l.length > 5 && l.length < 110) ||
    `Support importé (${detectedSubject})`;

  const firstChapter =
    lines.find((l) => /^(chapitre|partie|section|module|titre)\b/i.test(l)) || 'Chapitre 1 — Support importé';

  const sections: CourseSection[] = [];
  const officialAnswerKeys: string[] = [];
  const extractedExercises: ExerciseItem[] = [];

  let i = 0;
  let paragraphBuffer: string[] = [];

  const flushParagraph = () => {
    if (paragraphBuffer.length > 0) {
      sections.push({
        id: `sec-${Date.now()}-${sections.length}`,
        type: 'paragraph',
        content: paragraphBuffer.join(' '),
      });
      paragraphBuffer = [];
    }
  };

  while (i < lines.length) {
    const line = lines[i];

    // Table detection (pipe-separated or multiple columns with tabs)
    if ((line.includes('|') && line.split('|').length >= 3) || (line.includes('\t') && line.split('\t').length >= 2)) {
      flushParagraph();
      const rows: string[][] = [];
      while (i < lines.length && (lines[i].includes('|') || lines[i].includes('\t'))) {
        const delim = lines[i].includes('|') ? '|' : '\t';
        const cells = lines[i]
          .split(delim)
          .map((c) => c.trim())
          .filter((c, idx, arr) => !(delim === '|' && (idx === 0 || idx === arr.length - 1) && c === ''));
        if (cells.length >= 2 && !cells.every((c) => /^[-:]+$/.test(c))) {
          rows.push(cells);
        }
        i++;
      }
      if (rows.length > 0) {
        sections.push({
          id: `sec-${Date.now()}-${sections.length}`,
          type: 'table',
          title: 'Tableau extrait du document',
          content: rows.map((r) => r.join(' · ')).join('\n'),
          rows,
        });
      }
      continue;
    }

    // Chapter / Heading detection
    if (/^(chapitre|partie|titre)\s+[0-9ivx]+/i.test(line)) {
      flushParagraph();
      sections.push({
        id: `sec-${Date.now()}-${sections.length}`,
        type: 'chapter',
        title: line,
        content: lines[i + 1] && lines[i + 1].length > 20 ? lines[i + 1] : line,
      });
      if (lines[i + 1] && lines[i + 1].length > 20) i++;
      i++;
      continue;
    }

    if (/^(section|[IVX]+\.|[0-9]+\.)\s+[A-ZÀ-Ÿ]/.test(line) && line.length < 110) {
      flushParagraph();
      sections.push({
        id: `sec-${Date.now()}-${sections.length}`,
        type: 'heading',
        content: line,
      });
      i++;
      continue;
    }

    // Official Answer Key detection
    if (/^(corrig[ée]|r[ée]ponse\s+officielle|correction|solution)\s*[:\-]/i.test(line)) {
      flushParagraph();
      const keyText = line.replace(/^(corrig[ée]|r[ée]ponse\s+officielle|correction|solution)\s*[:\-]\s*/i, '').trim();
      officialAnswerKeys.push(keyText || line);
      sections.push({
        id: `sec-${Date.now()}-${sections.length}`,
        type: 'answer_key',
        content: keyText || line,
      });
      i++;
      continue;
    }

    // Formula detection
    if (
      line.length < 120 &&
      (/[=≈÷×±√π²³]/.test(line) || /\b[a-zA-Z]\s*=\s*[a-zA-Z0-9(]/.test(line)) &&
      !/^exercice|^question/i.test(line)
    ) {
      flushParagraph();
      sections.push({
        id: `sec-${Date.now()}-${sections.length}`,
        type: 'formula',
        title: 'Formule détectée',
        content: line,
      });
      i++;
      continue;
    }

    // Exercise detection
    if (/^(exercice|question|probl[èe]me|qcm)\s*[0-9]*\s*[:.\-]/i.test(line)) {
      flushParagraph();
      const exBlock = [line];
      let j = i + 1;
      const choices: string[] = [];
      let officialAns = '';

      while (
        j < lines.length &&
        !/^(chapitre|partie|section|exercice|question|probl[èe]me)\b/i.test(lines[j]) &&
        j - i < 8
      ) {
        const nextLine = lines[j];
        if (/^(corrig[ée]|r[ée]ponse|solution)\s*[:\-]/i.test(nextLine)) {
          officialAns = nextLine.replace(/^(corrig[ée]|r[ée]ponse|solution)\s*[:\-]\s*/i, '').trim();
          officialAnswerKeys.push(officialAns);
          j++;
          break;
        }
        if (/^[A-Da-d][).]\s+/.test(nextLine)) {
          choices.push(nextLine.replace(/^[A-Da-d][).]\s+/, '').trim());
        } else {
          exBlock.push(nextLine);
        }
        j++;
      }

      const promptText = exBlock.join(' ');
      sections.push({
        id: `sec-${Date.now()}-${sections.length}`,
        type: 'exercise',
        title: line.split(/[:.\-]/)[0] || 'Exercice extrait',
        content: promptText,
      });

      extractedExercises.push({
        id: `ex-imp-${Date.now()}-${extractedExercises.length}`,
        courseId: '',
        subject: detectedSubject,
        type: choices.length >= 2 ? 'qcm' : detectedSubject === 'Mathématiques' ? 'calcul' : 'question_ouverte',
        title: `Exercice extrait — ${inferredTitle.slice(0, 42)}`,
        prompt: promptText,
        choices: choices.length >= 2 ? choices : undefined,
        expectedAnswer:
          officialAns ||
          'Aucun corrigé officiel présent dans le document : compare ta réponse avec la méthodologie du cours.',
        answerSource: officialAns ? 'document_officiel' : 'correction_pedagogique',
        detailedExplanation: officialAns
          ? `Corrigé conservé depuis le document importé : ${officialAns}`
          : 'Ce support importé ne contenait pas de corrigé officiel pour cet exercice. R-ENSEIGNE fournit une grille d’auto-vérification basée sur les notions du document.',
        alternativeMethod: 'Relis le chapitre correspondant et décompose l’énoncé en données connues / inconnues.',
        malagasyNote: 'Vakio tsara ny fanontaniana ary ampitahao amin’ny lesona nampidirinao ny valin-teninao.',
        difficulty: 'moyen',
        commonPitfall: 'Répondre trop vite sans vérifier les termes clés de l’énoncé.',
        hint: 'Appuie-toi sur les définitions et formules extraites de ce document.',
      });

      i = j;
      continue;
    }

    paragraphBuffer.push(line);
    if (paragraphBuffer.join(' ').length > 360) {
      flushParagraph();
    }
    i++;
  }
  flushParagraph();

  if (sections.length === 0) {
    sections.push({
      id: `sec-${Date.now()}-0`,
      type: 'paragraph',
      content: cleanText,
    });
  }

  const courseId = `course-imp-${Date.now()}`;
  extractedExercises.forEach((ex) => {
    ex.courseId = courseId;
  });

  if (officialAnswerKeys.length === 0) {
    warnings.push(
      'Aucun corrigé officiel détecté dans le document. Les exercices extraits sont marqués en correction pédagogique sans invention de corrigé officiel.'
    );
  }

  const course: CourseDocument = {
    id: courseId,
    title: inferredTitle,
    subject: detectedSubject,
    chapter: firstChapter,
    courseType,
    sourceType: params.sourceType,
    sourceLabel: params.sourceLabel,
    importedAt: Date.now(),
    mastery: 0,
    importance: 'haute',
    difficulty: 'moyen',
    sections,
    rawText: cleanText,
    officialAnswerKeys,
  };

  const formulas = sections.filter((s) => s.type === 'formula').map((s) => s.content);
  const paragraphTexts = sections.filter((s) => s.type === 'paragraph' || s.type === 'chapter').map((s) => s.content);

  const summary: CourseSummary = {
    id: `sum-${courseId}`,
    courseId,
    title: `Fiche — ${inferredTitle}`,
    subject: detectedSubject,
    fullSummary: paragraphTexts.join('\n\n') || cleanText.slice(0, 2000),
    shortSummary: paragraphTexts.slice(0, 2).join(' ').slice(0, 480) || cleanText.slice(0, 480),
    memorySheet: `${inferredTitle}\n\nPoints essentiels :\n${paragraphTexts
      .slice(0, 4)
      .map((p) => `• ${p.slice(0, 150)}`)
      .join('\n')}`,
    keywords: [
      { term: detectedSubject, definition: `Matière classée automatiquement depuis ${params.sourceLabel}` },
      { term: firstChapter, definition: 'Chapitre principal détecté dans le document' },
    ],
    formulas,
    likelyExamQuestions:
      extractedExercises.length > 0
        ? extractedExercises.slice(0, 3).map((e) => e.prompt)
        : [`Expliquer les notions principales du document « ${inferredTitle} ».`],
    pitfalls: [
      'Ne pas confondre les notions clés du document avec des généralités hors sujet.',
      'Vérifier systématiquement les unités, accords ou conditions juridiques.',
    ],
    keyTakeaways: paragraphTexts.slice(0, 3).map((p) => p.slice(0, 160)),
    updatedAt: Date.now(),
  };

  const srsCard: SpacedRepetitionCard = {
    id: `srs-${courseId}`,
    refId: courseId,
    refType: 'course',
    title: inferredTitle,
    subject: detectedSubject,
    intervalDays: 1,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewAt: Date.now(),
    lastScore: 0,
    needsReview: true,
  };

  return { course, extractedExercises, summary, srsCard, warnings };
}

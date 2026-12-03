export type NavId =
  | 'accueil'
  | 'connect'
  | 'cours'
  | 'professeur'
  | 'exercices'
  | 'mathematiques'
  | 'resumes'
  | 'audio'
  | 'concours_blancs'
  | 'objectif_j10'
  | 'statistiques'
  | 'importation'
  | 'parametres';

export type SubjectName =
  | 'Mathématiques'
  | 'Français'
  | 'Culture générale'
  | 'Droit et institutions'
  | 'Économie'
  | 'Histoire'
  | 'Géographie'
  | 'Logique'
  | 'Autres';

export type ExerciseType =
  | 'qcm'
  | 'vrai_faux'
  | 'question_ouverte'
  | 'calcul'
  | 'probleme_math'
  | 'logique'
  | 'dissertation';

export type ExplanationLevel = 'debutant' | 'intermediaire' | 'avance';

export interface CourseSection {
  id: string;
  type: 'heading' | 'chapter' | 'paragraph' | 'table' | 'formula' | 'exercise' | 'answer_key';
  title?: string;
  content: string;
  rows?: string[][];
}

export interface CourseDocument {
  id: string;
  title: string;
  subject: SubjectName;
  chapter: string;
  courseType: 'cours' | 'td' | 'annale' | 'fiche';
  sourceType: 'cav_import' | 'local_file' | 'starter_pack';
  sourceLabel: string;
  importedAt: number;
  lastStudiedAt?: number;
  mastery: number;
  importance: 'haute' | 'moyenne' | 'normale';
  difficulty: 'facile' | 'moyen' | 'difficile';
  sections: CourseSection[];
  rawText: string;
  officialAnswerKeys: string[];
  malagasyKeyNote?: string;
  sourcePlatformId?: string;
  sourceUrl?: string;
  priority?: ResourcePriority;
  similarToTitle?: string;
}

export interface ExerciseItem {
  id: string;
  courseId?: string;
  subject: SubjectName;
  type: ExerciseType;
  title: string;
  prompt: string;
  choices?: string[];
  expectedAnswer: string;
  answerSource: 'document_officiel' | 'correction_pedagogique';
  detailedExplanation: string;
  alternativeMethod: string;
  malagasyNote: string;
  formulaUsed?: string;
  difficulty: 'facile' | 'moyen' | 'difficile';
  commonPitfall: string;
  hint: string;
}

export interface ExerciseAttempt {
  id: string;
  exerciseId: string;
  subject: SubjectName;
  type: ExerciseType;
  studentAnswer: string;
  isCorrect: boolean;
  score: number;
  detectedErrors: string[];
  timestamp: number;
}

export interface SpacedRepetitionCard {
  id: string;
  refId: string;
  refType: 'course' | 'exercise' | 'math';
  title: string;
  subject: SubjectName;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  nextReviewAt: number;
  lastScore: number;
  needsReview: boolean;
}

export interface CourseSummary {
  id: string;
  courseId: string;
  title: string;
  subject: SubjectName;
  fullSummary: string;
  shortSummary: string;
  memorySheet: string;
  keywords: { term: string; definition: string }[];
  formulas: string[];
  likelyExamQuestions: string[];
  pitfalls: string[];
  keyTakeaways: string[];
  updatedAt: number;
}

export interface StudySession {
  id: string;
  module: NavId;
  subject: SubjectName | 'Général';
  durationSeconds: number;
  dateISO: string;
}

export interface MockExamResult {
  id: string;
  title: string;
  dateISO: string;
  durationSeconds: number;
  scorePercent: number;
  totalQuestions: number;
  correctCount: number;
  bySubject: Record<string, { correct: number; total: number }>;
  answers: Record<string, string>;
}

export interface DayPlanTask {
  id: string;
  label: string;
  targetView: NavId;
  refId?: string;
}

export interface DayPlanItem {
  day: number;
  title: string;
  focusSubjects: SubjectName[];
  targetMinutes: number;
  completedMinutes: number;
  completedTaskIds: string[];
  tasks: DayPlanTask[];
  dailyScore?: number;
}

export interface AppSettings {
  airplaneMode: boolean;
  useGeminiWhenOnline: boolean;
  ttsRate: number;
  ttsVoiceURI: string;
  preferredLevel: ExplanationLevel;
  includeMalagasy: boolean;
  dailyTargetMinutes: number;
  examDateLabel: string;
}

export interface MathTopic {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  definition: string;
  formula: string;
  spokenFormula: string;
  symbols: { symbol: string; meaning: string }[];
  reasoningPrinciple: string;
  malagasyNote: string;
  solvedExample: {
    statement: string;
    steps: string[];
    conclusion: string;
  };
  guidedExercise: {
    statement: string;
    stepPrompts: { prompt: string; hint: string; expected: string }[];
  };
  autonomousExercise: {
    statement: string;
    expectedNumericOrText: string;
    unit?: string;
    explainedCorrection: string[];
    alternativeMethod: string;
    pitfall: string;
  };
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'tutor';
  content: string;
  simpleReformulation?: string;
  malagasyNote?: string;
  concreteExample?: string;
  stepByStep?: string[];
  alternativeMethod?: string;
  comprehensionCheck?: string;
  sourcedFromCourse?: boolean;
  sourceLabel?: string;
  timestamp: number;
}

export interface AudioTrack {
  id: string;
  title: string;
  subtitle: string;
  sourceType: 'cours' | 'resume' | 'correction';
  paragraphs: string[];
  rawParagraphs: string[];
}

export type ResourcePriority = 1 | 2 | 3;

export type PlatformCategory =
  | 'concours'
  | 'formation'
  | 'bibliotheque'
  | 'espace_etudiant'
  | 'portail_cours';

export interface DiscoveredResource {
  id: string;
  platformId: string;
  platformName: string;
  title: string;
  url: string;
  kind: 'cours' | 'pdf' | 'exercice' | 'corrige' | 'fiche' | 'complement';
  subject: SubjectName;
  chapter: string;
  priority: ResourcePriority;
  priorityReason: string;
  hasExercise: boolean;
  hasOfficialAnswerKey: boolean;
  downloadable: boolean;
  requiresManualBrowser: boolean;
  imported: boolean;
  importedCourseId?: string;
  similarToCourseId?: string;
  similarToTitle?: string;
  similarityPercent?: number;
  snippet?: string;
}

export interface ConnectedPlatform {
  id: string;
  name: string;
  baseUrl: string;
  loginUrl: string;
  category: PlatformCategory;
  sessionStatus: 'connected_browser' | 'token_memory' | 'public_accessible' | 'auth_required' | 'error';
  accessible: boolean;
  addedAt: number;
  lastAnalyzedAt?: number;
  categoriesScanned: string[];
  detectedSubjects: SubjectName[];
  resources: DiscoveredResource[];
  lastMessage?: string;
}

export interface OriginalFileRecord {
  id: string;
  courseId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  sourcePlatformId?: string;
  sourcePlatformName: string;
  sourceUrl?: string;
  downloadedAt: number;
  rawContentBase64?: string;
}

export interface SourceComparisonResult {
  theme: string;
  subject: SubjectName;
  sources: {
    courseId: string;
    title: string;
    sourceLabel: string;
    keyPoints: string[];
    officialAnswers: string[];
  }[];
  complementaryInsights: string[];
  differencesDetected: string[];
  consolidatedSynthesis: string;
}

export interface GapAnalysisReport {
  missingSubjects: SubjectName[];
  missingChapters: { subject: SubjectName; recommendation: string }[];
  unlinkedExercisesCount: number;
  lowMasterySubjects: { subject: SubjectName; mastery: number }[];
  j10ReadinessSummary: string;
}

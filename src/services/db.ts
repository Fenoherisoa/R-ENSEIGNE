import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  AppSettings,
  ConnectedPlatform,
  CourseDocument,
  CourseSummary,
  DayPlanItem,
  ExerciseAttempt,
  ExerciseItem,
  MockExamResult,
  OriginalFileRecord,
  SpacedRepetitionCard,
  StudySession,
} from '../types';

interface REnseigneDB extends DBSchema {
  courses: {
    key: string;
    value: CourseDocument;
  };
  exercises: {
    key: string;
    value: ExerciseItem;
  };
  attempts: {
    key: string;
    value: ExerciseAttempt;
  };
  summaries: {
    key: string;
    value: CourseSummary;
  };
  srsCards: {
    key: string;
    value: SpacedRepetitionCard;
  };
  sessions: {
    key: string;
    value: StudySession;
  };
  mockExams: {
    key: string;
    value: MockExamResult;
  };
  j10Plan: {
    key: number;
    value: DayPlanItem;
  };
  meta: {
    key: string;
    value: { key: string; value: unknown };
  };
  platforms: {
    key: string;
    value: ConnectedPlatform;
  };
  originalFiles: {
    key: string;
    value: OriginalFileRecord;
  };
}

const DB_NAME = 'r_enseigne_offline_db';
const DB_VERSION = 2;

let dbPromise: Promise<IDBPDatabase<REnseigneDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<REnseigneDB>> {
  if (!dbPromise) {
    dbPromise = openDB<REnseigneDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('courses')) db.createObjectStore('courses', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('exercises')) db.createObjectStore('exercises', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('attempts')) db.createObjectStore('attempts', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('summaries')) db.createObjectStore('summaries', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('srsCards')) db.createObjectStore('srsCards', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('sessions')) db.createObjectStore('sessions', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('mockExams')) db.createObjectStore('mockExams', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('j10Plan')) db.createObjectStore('j10Plan', { keyPath: 'day' });
        if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' });
        if (!db.objectStoreNames.contains('platforms')) db.createObjectStore('platforms', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('originalFiles')) db.createObjectStore('originalFiles', { keyPath: 'id' });
      },
    });
  }
  return dbPromise;
}

export const DEFAULT_SETTINGS: AppSettings = {
  airplaneMode: false,
  useGeminiWhenOnline: true,
  ttsRate: 1.0,
  ttsVoiceURI: '',
  preferredLevel: 'intermediaire',
  includeMalagasy: true,
  dailyTargetMinutes: 120,
  examDateLabel: 'Dans 10 jours',
};

export async function loadAllData() {
  const db = await getDB();
  const [
    courses,
    exercises,
    attempts,
    summaries,
    srsCards,
    sessions,
    mockExams,
    j10Plan,
    platforms,
    originalFiles,
    settingsRow,
    seededRow,
  ] = await Promise.all([
    db.getAll('courses'),
    db.getAll('exercises'),
    db.getAll('attempts'),
    db.getAll('summaries'),
    db.getAll('srsCards'),
    db.getAll('sessions'),
    db.getAll('mockExams'),
    db.getAll('j10Plan'),
    db.getAll('platforms'),
    db.getAll('originalFiles'),
    db.get('meta', 'settings'),
    db.get('meta', 'seeded_v1'),
  ]);

  return {
    courses,
    exercises,
    attempts,
    summaries,
    srsCards,
    sessions,
    mockExams,
    j10Plan: j10Plan.sort((a, b) => a.day - b.day),
    platforms,
    originalFiles,
    settings: (settingsRow?.value as AppSettings | undefined) ?? DEFAULT_SETTINGS,
    isSeeded: Boolean(seededRow?.value),
  };
}

export async function seedInitialDatabase(payload: {
  courses: CourseDocument[];
  exercises: ExerciseItem[];
  summaries: CourseSummary[];
  srsCards: SpacedRepetitionCard[];
  j10Plan: DayPlanItem[];
}) {
  const db = await getDB();
  const tx = db.transaction(
    ['courses', 'exercises', 'summaries', 'srsCards', 'j10Plan', 'meta'],
    'readwrite'
  );
  for (const c of payload.courses) await tx.objectStore('courses').put(c);
  for (const e of payload.exercises) await tx.objectStore('exercises').put(e);
  for (const s of payload.summaries) await tx.objectStore('summaries').put(s);
  for (const card of payload.srsCards) await tx.objectStore('srsCards').put(card);
  for (const day of payload.j10Plan) await tx.objectStore('j10Plan').put(day);
  await tx.objectStore('meta').put({ key: 'settings', value: DEFAULT_SETTINGS });
  await tx.objectStore('meta').put({ key: 'seeded_v1', value: true });
  await tx.done;
}

export async function saveCourse(course: CourseDocument) {
  const db = await getDB();
  await db.put('courses', course);
}

export async function deleteCourse(courseId: string) {
  const db = await getDB();
  await db.delete('courses', courseId);
}

export async function saveExercise(exercise: ExerciseItem) {
  const db = await getDB();
  await db.put('exercises', exercise);
}

export async function saveAttempt(attempt: ExerciseAttempt) {
  const db = await getDB();
  await db.put('attempts', attempt);
}

export async function saveSummary(summary: CourseSummary) {
  const db = await getDB();
  await db.put('summaries', summary);
}

export async function saveSrsCard(card: SpacedRepetitionCard) {
  const db = await getDB();
  await db.put('srsCards', card);
}

export async function saveStudySession(session: StudySession) {
  const db = await getDB();
  await db.put('sessions', session);
}

export async function saveMockExam(result: MockExamResult) {
  const db = await getDB();
  await db.put('mockExams', result);
}

export async function saveDayPlan(day: DayPlanItem) {
  const db = await getDB();
  await db.put('j10Plan', day);
}

export async function saveAllDayPlans(days: DayPlanItem[]) {
  const db = await getDB();
  const tx = db.transaction('j10Plan', 'readwrite');
  await tx.store.clear();
  for (const d of days) await tx.store.put(d);
  await tx.done;
}

export async function saveSettings(settings: AppSettings) {
  const db = await getDB();
  await db.put('meta', { key: 'settings', value: settings });
}

export async function savePlatform(platform: ConnectedPlatform) {
  const db = await getDB();
  await db.put('platforms', platform);
}

export async function deletePlatform(platformId: string) {
  const db = await getDB();
  await db.delete('platforms', platformId);
}

export async function saveOriginalFile(record: OriginalFileRecord) {
  const db = await getDB();
  await db.put('originalFiles', record);
}

export async function exportFullBackup(): Promise<string> {
  const data = await loadAllData();
  return JSON.stringify(
    {
      app: 'R-ENSEIGNE',
      exportedAt: new Date().toISOString(),
      version: 2,
      data,
    },
    null,
    2
  );
}

export async function restoreFullBackup(rawJson: string): Promise<void> {
  const parsed = JSON.parse(rawJson);
  const d = parsed?.data;
  if (!d || !Array.isArray(d.courses) || !Array.isArray(d.exercises)) {
    throw new Error('Fichier de sauvegarde R-ENSEIGNE invalide.');
  }
  const db = await getDB();
  const tx = db.transaction(
    [
      'courses',
      'exercises',
      'attempts',
      'summaries',
      'srsCards',
      'sessions',
      'mockExams',
      'j10Plan',
      'platforms',
      'originalFiles',
      'meta',
    ],
    'readwrite'
  );
  await Promise.all([
    tx.objectStore('courses').clear(),
    tx.objectStore('exercises').clear(),
    tx.objectStore('attempts').clear(),
    tx.objectStore('summaries').clear(),
    tx.objectStore('srsCards').clear(),
    tx.objectStore('sessions').clear(),
    tx.objectStore('mockExams').clear(),
    tx.objectStore('j10Plan').clear(),
    tx.objectStore('platforms').clear(),
    tx.objectStore('originalFiles').clear(),
  ]);
  for (const item of d.courses) await tx.objectStore('courses').put(item);
  for (const item of d.exercises) await tx.objectStore('exercises').put(item);
  for (const item of d.attempts ?? []) await tx.objectStore('attempts').put(item);
  for (const item of d.summaries ?? []) await tx.objectStore('summaries').put(item);
  for (const item of d.srsCards ?? []) await tx.objectStore('srsCards').put(item);
  for (const item of d.sessions ?? []) await tx.objectStore('sessions').put(item);
  for (const item of d.mockExams ?? []) await tx.objectStore('mockExams').put(item);
  for (const item of d.j10Plan ?? []) await tx.objectStore('j10Plan').put(item);
  for (const item of d.platforms ?? []) await tx.objectStore('platforms').put(item);
  for (const item of d.originalFiles ?? []) await tx.objectStore('originalFiles').put(item);
  if (d.settings) await tx.objectStore('meta').put({ key: 'settings', value: d.settings });
  await tx.objectStore('meta').put({ key: 'seeded_v1', value: true });
  await tx.done;
}

export function calculateNextSM2(
  card: SpacedRepetitionCard,
  qualityScorePercent: number
): SpacedRepetitionCard {
  const q = Math.max(0, Math.min(5, Math.round((qualityScorePercent / 100) * 5)));
  let { intervalDays, easeFactor, repetitions } = card;

  if (q < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 3;
    else intervalDays = Math.round(intervalDays * easeFactor);
    repetitions += 1;
  }

  easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  const nextReviewAt = Date.now() + intervalDays * 24 * 60 * 60 * 1000;

  return {
    ...card,
    intervalDays,
    easeFactor: Number(easeFactor.toFixed(2)),
    repetitions,
    nextReviewAt,
    lastScore: qualityScorePercent,
    needsReview: qualityScorePercent < 70,
  };
}

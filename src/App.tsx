import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Calculator,
  Calendar,
  FileText,
  FileUp,
  Globe,
  GraduationCap,
  Headphones,
  Home,
  Menu,
  Pause,
  PenTool,
  Plane,
  Play,
  Settings,
  SkipForward,
  Square,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  AudioTrack,
  ConnectedPlatform,
  CourseDocument,
  CourseSummary,
  DayPlanItem,
  ExerciseAttempt,
  ExerciseItem,
  MathTopic,
  MockExamResult,
  NavId,
  OriginalFileRecord,
  SpacedRepetitionCard,
  StudySession,
  SubjectName,
} from './types';
import {
  DEFAULT_SETTINGS,
  calculateNextSM2,
  deleteCourse as dbDeleteCourse,
  deletePlatform as dbDeletePlatform,
  loadAllData,
  saveAllDayPlans,
  saveAttempt,
  saveCourse,
  saveDayPlan,
  saveExercise,
  saveMockExam,
  saveOriginalFile,
  savePlatform,
  saveSettings,
  saveSrsCard,
  saveStudySession,
  saveSummary,
  seedInitialDatabase,
} from './services/db';
import {
  DEFAULT_J10_PLAN,
  SEED_COURSES,
  SEED_EXERCISES,
  SEED_SRS_CARDS,
  SEED_SUMMARIES,
} from './data/seedData';
import { formatFormulaForSpeech, pauseSpeech, resumeSpeech, speakParagraph, stopSpeech } from './services/ttsService';
import { useOnlineConnectivity } from './hooks/usePWAInstall';
import { DashboardHome } from './components/DashboardHome';
import { CoursesModule } from './components/CoursesModule';
import { ProfessorModule } from './components/ProfessorModule';
import { ExercisesModule } from './components/ExercisesModule';
import { MathAcademyModule } from './components/MathAcademyModule';
import { SummariesModule } from './components/SummariesModule';
import { AudioModule } from './components/AudioModule';
import { MockExamsModule } from './components/MockExamsModule';
import { PlanJ10Module } from './components/PlanJ10Module';
import { StatsModule } from './components/StatsModule';
import { ImportModule } from './components/ImportModule';
import { SettingsModule } from './components/SettingsModule';
import { ConnectModule } from './components/ConnectModule';
import { classifyResourcePriority } from './services/connectEngine';

interface NavItem {
  id: NavId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const FULL_MENU: NavItem[] = [
  { id: 'accueil', label: 'ACCUEIL', icon: Home },
  { id: 'connect', label: 'R-ENSEIGNE CONNECT', icon: Globe },
  { id: 'cours', label: 'MES COURS', icon: BookOpen },
  { id: 'professeur', label: 'MON PROFESSEUR', icon: GraduationCap },
  { id: 'exercices', label: 'EXERCICES', icon: PenTool },
  { id: 'mathematiques', label: 'MATHÉMATIQUES', icon: Calculator },
  { id: 'resumes', label: 'MES RÉSUMÉS', icon: FileText },
  { id: 'audio', label: 'LECTURE AUDIO', icon: Headphones },
  { id: 'concours_blancs', label: 'CONCOURS BLANCS', icon: Award },
  { id: 'objectif_j10', label: 'OBJECTIF J-10', icon: Calendar },
  { id: 'statistiques', label: 'STATISTIQUES', icon: BarChart3 },
  { id: 'importation', label: 'IMPORTATION', icon: FileUp },
  { id: 'parametres', label: 'PARAMÈTRES', icon: Settings },
];

export default function App() {
  const [loading, setLoading] = useState(true);
  const [activeNav, setActiveNav] = useState<NavId>('accueil');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [courses, setCourses] = useState<CourseDocument[]>([]);
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [attempts, setAttempts] = useState<ExerciseAttempt[]>([]);
  const [summaries, setSummaries] = useState<CourseSummary[]>([]);
  const [srsCards, setSrsCards] = useState<SpacedRepetitionCard[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [mockExams, setMockExams] = useState<MockExamResult[]>([]);
  const [j10Plan, setJ10Plan] = useState<DayPlanItem[]>(DEFAULT_J10_PLAN);
  const [platforms, setPlatforms] = useState<ConnectedPlatform[]>([]);
  const [originalFiles, setOriginalFiles] = useState<OriginalFileRecord[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [activeDayNumber, setActiveDayNumber] = useState<number>(1);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [geminiAvailableOnServer, setGeminiAvailableOnServer] = useState<boolean>(false);

  // Audio playback state (accessible across all modules)
  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(null);
  const [currentParagraphIndex, setCurrentParagraphIndex] = useState<number>(0);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [emblemFailed, setEmblemFailed] = useState(false);

  const { isEffectivelyOnline } = useOnlineConnectivity(settings.airplaneMode);
  const canUseGeminiOnline =
    isEffectivelyOnline && settings.useGeminiWhenOnline && geminiAvailableOnServer;

  const hydrate = useCallback(async () => {
    const existing = await loadAllData();
    if (!existing.isSeeded) {
      await seedInitialDatabase({
        courses: SEED_COURSES,
        exercises: SEED_EXERCISES,
        summaries: SEED_SUMMARIES,
        srsCards: SEED_SRS_CARDS,
        j10Plan: DEFAULT_J10_PLAN,
      });
      const fresh = await loadAllData();
      setCourses(fresh.courses);
      setExercises(fresh.exercises);
      setAttempts(fresh.attempts);
      setSummaries(fresh.summaries);
      setSrsCards(fresh.srsCards);
      setSessions(fresh.sessions);
      setMockExams(fresh.mockExams);
      setJ10Plan(fresh.j10Plan);
      setPlatforms(fresh.platforms);
      setOriginalFiles(fresh.originalFiles);
      setSettings(fresh.settings);
      setSelectedCourseId(fresh.courses[0]?.id || '');
    } else {
      setCourses(existing.courses);
      setExercises(existing.exercises);
      setAttempts(existing.attempts);
      setSummaries(existing.summaries);
      setSrsCards(existing.srsCards);
      setSessions(existing.sessions);
      setMockExams(existing.mockExams);
      setJ10Plan(existing.j10Plan.length > 0 ? existing.j10Plan : DEFAULT_J10_PLAN);
      setPlatforms(existing.platforms);
      setOriginalFiles(existing.originalFiles);
      setSettings(existing.settings);
      setSelectedCourseId(existing.courses[0]?.id || '');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!isEffectivelyOnline) return;
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { geminiAvailable?: boolean } | null) => {
        if (data) setGeminiAvailableOnServer(Boolean(data.geminiAvailable));
      })
      .catch(() => {
        setGeminiAvailableOnServer(false);
      });
  }, [isEffectivelyOnline]);

  // Passive local study time recorder every 60s
  useEffect(() => {
    const id = window.setInterval(() => {
      const session: StudySession = {
        id: `ses-${Date.now()}`,
        module: activeNav,
        subject: 'Général',
        durationSeconds: 60,
        dateISO: new Date().toISOString().slice(0, 10),
      };
      void saveStudySession(session).then(() => {
        setSessions((prev) => [...prev, session]);
      });
    }, 60000);
    return () => window.clearInterval(id);
  }, [activeNav]);

  // Audio playback driver
  const playTrackParagraph = useCallback(
    (track: AudioTrack, idx: number, rateOverride?: number, voiceOverride?: string) => {
      if (!track || idx < 0 || idx >= track.paragraphs.length) {
        setIsSpeaking(false);
        setIsPaused(false);
        return;
      }
      setCurrentTrack(track);
      setCurrentParagraphIndex(idx);
      setIsPaused(false);

      const started = speakParagraph({
        text: track.paragraphs[idx],
        rate: rateOverride ?? settings.ttsRate,
        voiceURI: voiceOverride ?? settings.ttsVoiceURI,
        onStart: () => {
          setIsSpeaking(true);
          setIsPaused(false);
        },
        onEnd: () => {
          if (idx + 1 < track.paragraphs.length) {
            playTrackParagraph(track, idx + 1, rateOverride, voiceOverride);
          } else {
            setIsSpeaking(false);
            setIsPaused(false);
          }
        },
        onError: () => {
          setIsSpeaking(false);
          setIsPaused(false);
        },
      });

      if (!started) {
        setIsSpeaking(false);
      }

      if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title,
          artist: 'R-ENSEIGNE — Ton professeur de poche',
          album: track.subtitle,
        });
        navigator.mediaSession.setActionHandler('pause', () => {
          pauseSpeech();
          setIsPaused(true);
        });
        navigator.mediaSession.setActionHandler('play', () => {
          resumeSpeech();
          setIsPaused(false);
        });
        navigator.mediaSession.setActionHandler('nexttrack', () => {
          if (idx + 1 < track.paragraphs.length) {
            playTrackParagraph(track, idx + 1);
          }
        });
        navigator.mediaSession.setActionHandler('previoustrack', () => {
          if (idx > 0) {
            playTrackParagraph(track, idx - 1);
          }
        });
      }
    },
    [settings.ttsRate, settings.ttsVoiceURI]
  );

  const handlePlayPause = () => {
    if (!currentTrack) return;
    if (isSpeaking && !isPaused) {
      pauseSpeech();
      setIsPaused(true);
    } else if (isPaused) {
      resumeSpeech();
      setIsPaused(false);
    } else {
      playTrackParagraph(currentTrack, currentParagraphIndex);
    }
  };

  const handleStopAudio = () => {
    stopSpeech();
    setIsSpeaking(false);
    setIsPaused(false);
    setCurrentTrack(null);
    setCurrentParagraphIndex(0);
  };

  const handleSpeakAdhocText = (title: string, text: string) => {
    const raw = text
      .split(/(?<=[.!?])\s+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const track: AudioTrack = {
      id: `adhoc-${Date.now()}`,
      title,
      subtitle: 'Lecture vocale R-ENSEIGNE',
      sourceType: 'cours',
      rawParagraphs: raw.length > 0 ? raw : [text],
      paragraphs: (raw.length > 0 ? raw : [text]).map(formatFormulaForSpeech),
    };
    playTrackParagraph(track, 0);
  };

  const handleListenCourse = (course: CourseDocument) => {
    const raw = course.sections.map((s) => (s.title ? `${s.title}. ${s.content}` : s.content));
    const track: AudioTrack = {
      id: `trk-c-${course.id}`,
      title: course.title,
      subtitle: `${course.subject} · ${course.chapter}`,
      sourceType: 'cours',
      rawParagraphs: raw,
      paragraphs: raw.map(formatFormulaForSpeech),
    };
    playTrackParagraph(track, 0);
    setActiveNav('audio');
  };

  const handleNavigate = (view: NavId, refId?: string) => {
    if (refId) setSelectedCourseId(refId);
    setActiveNav(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateSettings = (next: AppSettings) => {
    setSettings(next);
    void saveSettings(next);
  };

  const handleMarkCourseStudied = (course: CourseDocument) => {
    const updated: CourseDocument = {
      ...course,
      mastery: Math.min(100, course.mastery + 20),
      lastStudiedAt: Date.now(),
    };
    setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    void saveCourse(updated);
  };

  const handleDeleteCourse = (courseId: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    void dbDeleteCourse(courseId);
  };

  const handleRecordAttempt = (attempt: ExerciseAttempt, exercise: ExerciseItem) => {
    setAttempts((prev) => [...prev, attempt]);
    void saveAttempt(attempt);

    if (exercise.courseId) {
      const target = courses.find((c) => c.id === exercise.courseId);
      if (target) {
        const delta = attempt.isCorrect ? 10 : -5;
        const updatedCourse: CourseDocument = {
          ...target,
          mastery: Math.max(0, Math.min(100, target.mastery + delta)),
          lastStudiedAt: Date.now(),
        };
        setCourses((prev) => prev.map((c) => (c.id === updatedCourse.id ? updatedCourse : c)));
        void saveCourse(updatedCourse);
      }
    }

    const existingCard = srsCards.find((c) => c.refId === exercise.id);
    const baseCard: SpacedRepetitionCard = existingCard || {
      id: `srs-${exercise.id}`,
      refId: exercise.id,
      refType: 'exercise',
      title: exercise.title,
      subject: exercise.subject,
      intervalDays: 1,
      easeFactor: 2.5,
      repetitions: 0,
      nextReviewAt: Date.now(),
      lastScore: attempt.score,
      needsReview: !attempt.isCorrect,
    };
    const nextCard = calculateNextSM2(baseCard, attempt.score);
    setSrsCards((prev) => {
      const idx = prev.findIndex((c) => c.id === nextCard.id);
      if (idx >= 0) return prev.map((c) => (c.id === nextCard.id ? nextCard : c));
      return [...prev, nextCard];
    });
    void saveSrsCard(nextCard);
  };

  const handleRecordMathMastery = (topic: MathTopic, score: number) => {
    const existing = srsCards.find((c) => c.refId === topic.id);
    const base: SpacedRepetitionCard = existing || {
      id: `srs-${topic.id}`,
      refId: topic.id,
      refType: 'math',
      title: `Mathématiques — ${topic.title}`,
      subject: 'Mathématiques',
      intervalDays: 1,
      easeFactor: 2.5,
      repetitions: 0,
      nextReviewAt: Date.now(),
      lastScore: score,
      needsReview: score < 70,
    };
    const next = calculateNextSM2(base, score);
    setSrsCards((prev) => {
      const idx = prev.findIndex((c) => c.id === next.id);
      if (idx >= 0) return prev.map((c) => (c.id === next.id ? next : c));
      return [...prev, next];
    });
    void saveSrsCard(next);
  };

  const handleSaveSummary = (updated: CourseSummary) => {
    setSummaries((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    void saveSummary(updated);
  };

  const handleImportSuccess = (payload: {
    course: CourseDocument;
    extractedExercises: ExerciseItem[];
    summary: CourseSummary;
    srsCard: SpacedRepetitionCard;
  }) => {
    setCourses((prev) => [payload.course, ...prev]);
    void saveCourse(payload.course);

    if (payload.extractedExercises.length > 0) {
      setExercises((prev) => [...payload.extractedExercises, ...prev]);
      for (const ex of payload.extractedExercises) void saveExercise(ex);
    }

    setSummaries((prev) => [payload.summary, ...prev]);
    void saveSummary(payload.summary);

    setSrsCards((prev) => [payload.srsCard, ...prev]);
    void saveSrsCard(payload.srsCard);
  };

  const handleSavePlatform = (plat: ConnectedPlatform) => {
    setPlatforms((prev) => {
      const idx = prev.findIndex((p) => p.id === plat.id);
      if (idx >= 0) return prev.map((p) => (p.id === plat.id ? plat : p));
      return [plat, ...prev];
    });
    void savePlatform(plat);
  };

  const handleSaveAllPlatforms = (nextList: ConnectedPlatform[]) => {
    setPlatforms(nextList);
    for (const p of nextList) void savePlatform(p);
  };

  const handleDeletePlatform = (platformId: string) => {
    setPlatforms((prev) => prev.filter((p) => p.id !== platformId));
    void dbDeletePlatform(platformId);
  };

  const handleConnectImportSuccess = (payload: {
    course: CourseDocument;
    extractedExercises: ExerciseItem[];
    summary: CourseSummary;
    srsCard: SpacedRepetitionCard;
    originalFile?: OriginalFileRecord;
    platformId: string;
    resourceId: string;
  }) => {
    handleImportSuccess(payload);
    if (payload.originalFile) {
      setOriginalFiles((prev) => [payload.originalFile!, ...prev]);
      void saveOriginalFile(payload.originalFile);
    }
    setPlatforms((prev) =>
      prev.map((p) => {
        if (p.id !== payload.platformId) return p;
        const updated: ConnectedPlatform = {
          ...p,
          resources: p.resources.map((r) =>
            r.id === payload.resourceId
              ? { ...r, imported: true, importedCourseId: payload.course.id }
              : r
          ),
        };
        void savePlatform(updated);
        return updated;
      })
    );
  };

  const handleOrganizeLibrary = () => {
    const reorganized = courses
      .map((c) => {
        const { priority } = classifyResourcePriority(c.subject, c.courseType === 'fiche' ? 'fiche' : 'cours', c.title);
        const updated: CourseDocument = { ...c, priority };
        void saveCourse(updated);
        return updated;
      })
      .sort((a, b) => (a.priority ?? 2) - (b.priority ?? 2));
    setCourses(reorganized);
  };

  const handleSaveMockExam = (result: MockExamResult) => {
    setMockExams((prev) => [...prev, result]);
    void saveMockExam(result);
  };

  const handleToggleDayTask = (dayNum: number, taskId: string) => {
    setJ10Plan((prev) =>
      prev.map((d) => {
        if (d.day !== dayNum) return d;
        const exists = d.completedTaskIds.includes(taskId);
        const completedTaskIds = exists
          ? d.completedTaskIds.filter((id) => id !== taskId)
          : [...d.completedTaskIds, taskId];
        const updated = { ...d, completedTaskIds };
        void saveDayPlan(updated);
        return updated;
      })
    );
  };

  const handleAddStudyMinutes = (dayNum: number, minutes: number) => {
    setJ10Plan((prev) =>
      prev.map((d) => {
        if (d.day !== dayNum) return d;
        const updated = { ...d, completedMinutes: d.completedMinutes + minutes };
        void saveDayPlan(updated);
        return updated;
      })
    );
  };

  const handleAdaptPlanToImported = () => {
    const importedSubjects = Array.from(new Set(courses.map((c) => c.subject))) as SubjectName[];
    const weakestFirst = [...courses].sort((a, b) => a.mastery - b.mastery);
    const updatedPlan = j10Plan.map((day) => {
      if (day.day === 6 && importedSubjects.length > 0) {
        return {
          ...day,
          focusSubjects: importedSubjects.slice(0, 3),
          tasks: [
            ...day.tasks.slice(0, 2),
            ...weakestFirst.slice(0, 2).map((c, idx) => ({
              id: `adapt-j6-${idx}-${c.id}`,
              label: `Réviser : ${c.title} (${c.mastery}% maîtrise)`,
              targetView: 'cours' as NavId,
              refId: c.id,
            })),
          ],
        };
      }
      if (day.day === 8 && weakestFirst.length > 0) {
        return {
          ...day,
          tasks: [
            {
              id: `adapt-j8-weak`,
              label: `Priorité lacune : ${weakestFirst[0].title}`,
              targetView: 'cours' as NavId,
              refId: weakestFirst[0].id,
            },
            ...day.tasks.slice(1),
          ],
        };
      }
      return day;
    });
    setJ10Plan(updatedPlan);
    void saveAllDayPlans(updatedPlan);
  };

  const handleReviewSrsCard = (card: SpacedRepetitionCard, score: number) => {
    const next = calculateNextSM2(card, score);
    setSrsCards((prev) => prev.map((c) => (c.id === next.id ? next : c)));
    void saveSrsCard(next);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B172A] text-white flex flex-col items-center justify-center p-6 text-center">
        <p className="font-display text-2xl font-bold tracking-tight">R-ENSEIGNE</p>
        <p className="mt-1 text-sm text-teal-300">Chargement de ta base pédagogique hors ligne...</p>
      </div>
    );
  }

  const currentNavMeta = FULL_MENU.find((m) => m.id === activeNav) || FULL_MENU[0];

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-[#0B172A] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0B172A] text-white border-r border-slate-800 z-30">
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          {!emblemFailed ? (
            <img
              src="/src/assets/images/emblem_r_enseigne_1796301168239.jpg"
              alt="Logo R-ENSEIGNE"
              referrerPolicy="no-referrer"
              onError={() => setEmblemFailed(true)}
              className="w-10 h-10 rounded-xl object-cover shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-[#14B8A6] text-[#0B172A] font-bold flex items-center justify-center shrink-0">
              R
            </div>
          )}
          <div className="min-w-0">
            <p className="font-display font-bold text-base tracking-tight truncate">R-ENSEIGNE</p>
            <p className="text-[11px] text-teal-300 truncate">Ton professeur de poche</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {FULL_MENU.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`w-full min-h-[42px] px-3.5 py-2 rounded-xl text-left text-xs font-semibold flex items-center gap-3 transition-colors ${
                  active
                    ? 'bg-[#14B8A6] text-[#0B172A]'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 text-xs text-slate-400">
          <button
            onClick={() =>
              handleUpdateSettings({ ...settings, airplaneMode: !settings.airplaneMode })
            }
            className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 flex items-center justify-between"
          >
            <span className="inline-flex items-center gap-2">
              <Plane className="w-3.5 h-3.5 text-teal-400" />
              <span>Mode Avion</span>
            </span>
            <span className="font-semibold text-teal-300">
              {settings.airplaneMode ? 'Activé' : 'Auto'}
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-[#0B172A] text-white h-full flex flex-col z-10">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-display font-bold text-base">R-ENSEIGNE</p>
                <p className="text-[11px] text-teal-300">Ton professeur de poche</p>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-white/10"
                aria-label="Fermer le menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {FULL_MENU.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold flex items-center gap-3 ${
                      active
                        ? 'bg-[#14B8A6] text-[#0B172A]'
                        : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Top Bar (3-zone contract, <= 56px on mobile) */}
        <header className="sticky top-0 z-20 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#0B172A] hover:bg-slate-100"
              aria-label="Ouvrir le menu complet"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-display font-bold text-base text-[#0B172A] whitespace-nowrap shrink-0 lg:hidden">
              R-ENSEIGNE
            </span>
            <span className="hidden lg:inline font-display font-semibold text-sm text-[#0B172A] whitespace-nowrap shrink-0">
              {currentNavMeta.label}
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
            <button
              onClick={() => handleNavigate('connect')}
              className="hover:text-[#0B172A] whitespace-nowrap shrink-0"
            >
              Connect
            </button>
            <button
              onClick={() => handleNavigate('cours')}
              className="hover:text-[#0B172A] whitespace-nowrap shrink-0"
            >
              Mes Cours
            </button>
            <button
              onClick={() => handleNavigate('professeur')}
              className="hover:text-[#0B172A] whitespace-nowrap shrink-0"
            >
              Mon Professeur
            </button>
            <button
              onClick={() => handleNavigate('mathematiques')}
              className="hover:text-[#0B172A] whitespace-nowrap shrink-0"
            >
              Mathématiques
            </button>
            <button
              onClick={() => handleNavigate('objectif_j10')}
              className="hover:text-[#0B172A] whitespace-nowrap shrink-0"
            >
              Objectif J-10
            </button>
          </nav>

          <div className="shrink-0">
            <button
              onClick={() => handleNavigate('importation')}
              className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#0B172A] text-white text-xs font-semibold hover:bg-[#142542] whitespace-nowrap shrink-0"
            >
              Importer cours
            </button>
          </div>
        </header>

        {/* Active Module Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-28 lg:pb-24">
          {activeNav === 'accueil' && (
            <DashboardHome
              courses={courses}
              exercises={exercises}
              attempts={attempts}
              sessions={sessions}
              srsCards={srsCards}
              j10Plan={j10Plan}
              activeDayNumber={activeDayNumber}
              isEffectivelyOnline={isEffectivelyOnline}
              airplaneMode={settings.airplaneMode}
              onNavigate={handleNavigate}
            />
          )}

          {activeNav === 'connect' && (
            <ConnectModule
              platforms={platforms}
              courses={courses}
              exercises={exercises}
              originalFiles={originalFiles}
              isEffectivelyOnline={isEffectivelyOnline}
              canUseGeminiOnline={canUseGeminiOnline}
              onSavePlatform={handleSavePlatform}
              onSaveAllPlatforms={handleSaveAllPlatforms}
              onDeletePlatform={handleDeletePlatform}
              onImportResourceSuccess={handleConnectImportSuccess}
              onOrganizeLibrary={handleOrganizeLibrary}
              onPrepareJ10FromConnect={handleAdaptPlanToImported}
              onNavigate={handleNavigate}
            />
          )}

          {activeNav === 'cours' && (
            <CoursesModule
              courses={courses}
              selectedCourseId={selectedCourseId}
              onSelectCourse={setSelectedCourseId}
              onMarkStudied={handleMarkCourseStudied}
              onDeleteCourse={handleDeleteCourse}
              onAskTutor={(id) => {
                setSelectedCourseId(id);
                handleNavigate('professeur');
              }}
              onListenCourse={handleListenCourse}
              onNavigate={handleNavigate}
            />
          )}

          {activeNav === 'professeur' && (
            <ProfessorModule
              courses={courses}
              initialCourseId={selectedCourseId}
              preferredLevel={settings.preferredLevel}
              includeMalagasy={settings.includeMalagasy}
              canUseGeminiOnline={canUseGeminiOnline}
              onSpeakText={handleSpeakAdhocText}
            />
          )}

          {activeNav === 'exercices' && (
            <ExercisesModule
              exercises={exercises}
              attempts={attempts}
              canUseGeminiOnline={canUseGeminiOnline}
              onRecordAttempt={handleRecordAttempt}
              onSpeakText={handleSpeakAdhocText}
            />
          )}

          {activeNav === 'mathematiques' && (
            <MathAcademyModule
              onSpeakText={handleSpeakAdhocText}
              onRecordMathMastery={handleRecordMathMastery}
            />
          )}

          {activeNav === 'resumes' && (
            <SummariesModule
              summaries={summaries}
              initialCourseId={selectedCourseId}
              onSaveSummary={handleSaveSummary}
              onSpeakText={handleSpeakAdhocText}
            />
          )}

          {activeNav === 'audio' && (
            <AudioModule
              courses={courses}
              summaries={summaries}
              exercises={exercises}
              currentTrack={currentTrack}
              currentParagraphIndex={currentParagraphIndex}
              isSpeaking={isSpeaking}
              isPaused={isPaused}
              rate={settings.ttsRate}
              voiceURI={settings.ttsVoiceURI}
              onSelectTrack={(track, idx = 0) => playTrackParagraph(track, idx)}
              onPlayPause={handlePlayPause}
              onStop={handleStopAudio}
              onJumpParagraph={(idx) => {
                if (currentTrack) playTrackParagraph(currentTrack, idx);
              }}
              onChangeRate={(rate) => {
                handleUpdateSettings({ ...settings, ttsRate: rate });
                if (currentTrack && isSpeaking) {
                  playTrackParagraph(currentTrack, currentParagraphIndex, rate);
                }
              }}
              onChangeVoice={(voiceURI) => {
                handleUpdateSettings({ ...settings, ttsVoiceURI: voiceURI });
                if (currentTrack && isSpeaking) {
                  playTrackParagraph(currentTrack, currentParagraphIndex, settings.ttsRate, voiceURI);
                }
              }}
            />
          )}

          {activeNav === 'concours_blancs' && (
            <MockExamsModule
              exercises={exercises}
              mockExams={mockExams}
              onSaveMockExam={handleSaveMockExam}
            />
          )}

          {activeNav === 'objectif_j10' && (
            <PlanJ10Module
              j10Plan={j10Plan}
              activeDayNumber={activeDayNumber}
              courses={courses}
              srsCards={srsCards}
              onSetActiveDay={setActiveDayNumber}
              onToggleTask={handleToggleDayTask}
              onAddStudyMinutes={handleAddStudyMinutes}
              onAdaptPlanToImported={handleAdaptPlanToImported}
              onReviewSrsCard={handleReviewSrsCard}
              onNavigate={handleNavigate}
            />
          )}

          {activeNav === 'statistiques' && (
            <StatsModule
              courses={courses}
              attempts={attempts}
              mockExams={mockExams}
              sessions={sessions}
            />
          )}

          {activeNav === 'importation' && (
            <ImportModule
              canUseGeminiOnline={canUseGeminiOnline}
              onImportSuccess={handleImportSuccess}
              onOpenImportedCourse={(id) => {
                setSelectedCourseId(id);
                handleNavigate('cours', id);
              }}
            />
          )}

          {activeNav === 'parametres' && (
            <SettingsModule
              settings={settings}
              courseCount={courses.length}
              exerciseCount={exercises.length}
              onUpdateSettings={handleUpdateSettings}
              onRestoreComplete={hydrate}
            />
          )}
        </main>

        {/* Persistent Mini Audio Bar while navigating */}
        {currentTrack && activeNav !== 'audio' && (
          <div className="fixed bottom-16 lg:bottom-4 right-4 left-4 lg:left-72 z-30 bg-[#0B172A] text-white rounded-2xl px-4 py-2.5 border border-slate-700 shadow-lg flex items-center justify-between gap-3">
            <button
              onClick={() => handleNavigate('audio')}
              className="min-w-0 text-left flex-1"
            >
              <p className="text-xs font-semibold truncate text-teal-300">
                Lecture audio · Paragraphe {currentParagraphIndex + 1}/{currentTrack.paragraphs.length}
              </p>
              <p className="text-sm font-medium truncate">{currentTrack.title}</p>
            </button>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={handlePlayPause}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-[#14B8A6] text-[#0B172A] flex items-center justify-center"
                aria-label={isSpeaking && !isPaused ? 'Pause' : 'Lire'}
              >
                {isSpeaking && !isPaused ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                onClick={() => {
                  if (currentParagraphIndex + 1 < currentTrack.paragraphs.length) {
                    playTrackParagraph(currentTrack, currentParagraphIndex + 1);
                  }
                }}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 text-white flex items-center justify-center"
                aria-label="Paragraphe suivant"
              >
                <SkipForward className="w-4 h-4" />
              </button>
              <button
                onClick={handleStopAudio}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 text-white flex items-center justify-center"
                aria-label="Arrêter la lecture"
              >
                <Square className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Mobile Bottom Tab Bar (<= 56px, total sticky height with header <= 15%) */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 items-center">
          {[
            { id: 'accueil' as NavId, label: 'Accueil', icon: Home },
            { id: 'cours' as NavId, label: 'Cours', icon: BookOpen },
            { id: 'professeur' as NavId, label: 'Prof', icon: GraduationCap },
            { id: 'exercices' as NavId, label: 'Exos', icon: PenTool },
            { id: 'objectif_j10' as NavId, label: 'J-10', icon: Calendar },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeNav === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleNavigate(tab.id)}
                className={`h-full flex flex-col items-center justify-center gap-0.5 ${
                  active ? 'text-[#0D9488] font-semibold' : 'text-slate-500'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] leading-none">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Download,
  FilePlus2,
  GraduationCap,
  Headphones,
  Plane,
  TrendingUp,
} from 'lucide-react';
import type {
  CourseDocument,
  DayPlanItem,
  ExerciseAttempt,
  ExerciseItem,
  NavId,
  SpacedRepetitionCard,
  StudySession,
} from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface DashboardHomeProps {
  courses: CourseDocument[];
  exercises: ExerciseItem[];
  attempts: ExerciseAttempt[];
  sessions: StudySession[];
  srsCards: SpacedRepetitionCard[];
  j10Plan: DayPlanItem[];
  activeDayNumber: number;
  isEffectivelyOnline: boolean;
  airplaneMode: boolean;
  onNavigate: (view: NavId, refId?: string) => void;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({
  courses,
  exercises,
  attempts,
  sessions,
  srsCards,
  j10Plan,
  activeDayNumber,
  isEffectivelyOnline,
  airplaneMode,
  onNavigate,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const globalMastery =
    courses.length > 0
      ? Math.round(courses.reduce((acc, c) => acc + c.mastery, 0) / courses.length)
      : 0;

  const totalMinutes = Math.round(
    sessions.reduce((acc, s) => acc + s.durationSeconds, 0) / 60 +
      j10Plan.reduce((acc, d) => acc + d.completedMinutes, 0)
  );

  const weakSubjectsMap = new Map<string, { total: number; count: number }>();
  for (const c of courses) {
    const entry = weakSubjectsMap.get(c.subject) || { total: 0, count: 0 };
    entry.total += c.mastery;
    entry.count += 1;
    weakSubjectsMap.set(c.subject, entry);
  }
  for (const a of attempts) {
    const entry = weakSubjectsMap.get(a.subject) || { total: 0, count: 0 };
    entry.total += a.score;
    entry.count += 1;
    weakSubjectsMap.set(a.subject, entry);
  }

  const weakPoints = Array.from(weakSubjectsMap.entries())
    .map(([subject, val]) => ({ subject, avg: Math.round(val.total / val.count) }))
    .sort((a, b) => a.avg - b.avg)
    .slice(0, 3);

  const todayPlan = j10Plan.find((d) => d.day === activeDayNumber) || j10Plan[0];
  const dueCards = srsCards.filter((c) => c.nextReviewAt <= Date.now() || c.needsReview);

  return (
    <div className="space-y-8">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#0B172A] text-white rounded-2xl overflow-hidden border border-slate-800">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-teal-300 tracking-wide">
              <span>R-ENSEIGNE</span>
              <span aria-hidden="true">·</span>
              <span>Ton professeur de poche</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                {!isEffectivelyOnline && <Plane className="w-3.5 h-3.5" />}
                {airplaneMode
                  ? 'Mode Avion activé (100% hors ligne)'
                  : isEffectivelyOnline
                    ? 'Hors ligne prêt · Gemini disponible'
                    : 'Mode hors ligne actif'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white text-balance leading-tight">
              Prépare ton concours administratif en 10 jours, même sans Internet.
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              Importe tes supports CAV et PDF, comprends chaque notion en français et en malagasy,
              écoute tes leçons en audio et maîtrise les épreuves grâce à la répétition espacée.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('objectif_j10')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14B8A6] text-[#0B172A] font-semibold text-sm hover:bg-teal-300 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>Continuer Objectif J-{11 - (todayPlan?.day ?? 1)}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('connect')}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/10 text-white font-medium text-sm hover:bg-white/15 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <FilePlus2 className="w-4 h-4 text-teal-300" />
              <span>R-ENSEIGNE Connect</span>
            </button>

            {!isInstalled && (isInstallable || isIOS) && (
              <button
                onClick={() => (isInstallable ? void install() : setShowInstallHelp((v) => !v))}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-teal-400/40 text-teal-200 font-medium text-sm hover:bg-teal-400/10 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Installer sur Android / Mobile</span>
              </button>
            )}
          </div>

          {showInstallHelp && (
            <div className="p-4 rounded-xl bg-white/10 text-xs text-slate-200 space-y-1">
              <p className="font-semibold text-white">Installation sur smartphone :</p>
              <p>
                Sur Android Chrome : ouvre le menu du navigateur puis choisis « Installer
                l’application ». Sur iOS Safari : touche Partager puis « Sur l’écran d’accueil ».
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full bg-[#142542]">
          {!heroImgFailed ? (
            <img
              src="/src/assets/images/hero_study_desk_1796301169060.jpg"
              alt="Espace d'étude R-ENSEIGNE avec cahier et livre de préparation"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#142542]">
              <GraduationCap className="w-12 h-12 text-teal-400 mb-2" />
              <p className="text-sm font-medium text-white">Espace de révision hors ligne</p>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B172A]/85 via-[#0B172A]/20 to-transparent flex items-end p-6">
            <div className="text-xs text-slate-200">
              <p className="font-semibold text-white text-sm">Programme actif : Jour {todayPlan?.day ?? 1} / 10</p>
              <p className="text-slate-300 mt-0.5">{todayPlan?.title}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <p className="text-xs font-medium text-slate-500">Cours importés</p>
          <p className="mt-2 text-3xl font-bold text-[#0B172A] tabular-nums">{courses.length}</p>
          <p className="mt-1 text-xs text-slate-500">Stockés localement hors ligne</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <p className="text-xs font-medium text-slate-500">Exercices disponibles</p>
          <p className="mt-2 text-3xl font-bold text-[#0B172A] tabular-nums">{exercises.length}</p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">{attempts.length} tentatives enregistrées</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <p className="text-xs font-medium text-slate-500">Progression globale</p>
          <p className="mt-2 text-3xl font-bold text-[#0D9488] tabular-nums">{globalMastery}%</p>
          <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-[#0D9488] rounded-full" style={{ width: `${globalMastery}%` }} />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <p className="text-xs font-medium text-slate-500">Temps d’apprentissage</p>
          <p className="mt-2 text-3xl font-bold text-[#0B172A] tabular-nums">{totalMinutes} min</p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">{dueCards.length} révisions à consolider</p>
        </div>
      </section>

      {/* Two-column Actionable Dashboard: Objectifs du jour & Points faibles */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Objectives */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#0B172A]">
                Objectifs du jour (Jour {todayPlan?.day ?? 1})
              </h2>
              <p className="text-sm text-slate-500">{todayPlan?.title}</p>
            </div>
            <button
              onClick={() => onNavigate('objectif_j10')}
              className="text-xs font-semibold text-[#0D9488] hover:underline whitespace-nowrap shrink-0"
            >
              Voir tout le plan
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {(todayPlan?.tasks || []).map((task) => {
              const done = todayPlan?.completedTaskIds.includes(task.id);
              return (
                <div key={task.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className={`text-sm font-medium ${done ? 'line-through text-slate-400' : 'text-[#0B172A]'}`}>
                      {task.label}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {done ? 'Terminé' : 'À réaliser aujourd’hui'}
                    </p>
                  </div>
                  <button
                    onClick={() => onNavigate(task.targetView, task.refId)}
                    className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#F4F7FA] hover:bg-slate-200 text-[#0B172A] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    Ouvrir
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Weak Points + Quick Modules */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#0B172A]">Points faibles prioritaires</h2>
              <button
                onClick={() => onNavigate('statistiques')}
                className="text-xs font-semibold text-[#0D9488] hover:underline whitespace-nowrap shrink-0"
              >
                Statistiques
              </button>
            </div>

            {weakPoints.length === 0 ? (
              <p className="text-sm text-slate-500">
                Commence par importer un cours ou faire un exercice pour détecter tes axes d’amélioration.
              </p>
            ) : (
              <div className="space-y-3">
                {weakPoints.map((wp) => (
                  <div key={wp.subject} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-[#0B172A]">{wp.subject}</span>
                      <span className="text-xs font-mono tabular-nums text-slate-600">{wp.avg}% maîtrise</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${wp.avg < 50 ? 'bg-amber-500' : 'bg-[#0D9488]'}`}
                        style={{ width: `${Math.max(8, wp.avg)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => onNavigate('professeur')}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0B172A] text-white text-sm font-medium hover:bg-[#142542] transition-colors flex items-center justify-center gap-2"
            >
              <GraduationCap className="w-4 h-4 text-teal-400" />
              <span>Travailler ces notions avec Mon Professeur</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 grid grid-cols-2 gap-3">
            <button
              onClick={() => onNavigate('mathematiques')}
              className="min-h-[44px] p-3 rounded-xl bg-[#F4F7FA] hover:bg-slate-200 text-left transition-colors"
            >
              <TrendingUp className="w-4 h-4 text-[#0D9488] mb-1.5" />
              <p className="text-sm font-semibold text-[#0B172A]">Mathématiques</p>
              <p className="text-xs text-slate-500">12 modules guidés</p>
            </button>
            <button
              onClick={() => onNavigate('audio')}
              className="min-h-[44px] p-3 rounded-xl bg-[#F4F7FA] hover:bg-slate-200 text-left transition-colors"
            >
              <Headphones className="w-4 h-4 text-[#0D9488] mb-1.5" />
              <p className="text-sm font-semibold text-[#0B172A]">Lecture Audio</p>
              <p className="text-xs text-slate-500">Voix française offline</p>
            </button>
            <button
              onClick={() => onNavigate('cours')}
              className="min-h-[44px] p-3 rounded-xl bg-[#F4F7FA] hover:bg-slate-200 text-left transition-colors"
            >
              <BookOpen className="w-4 h-4 text-[#0D9488] mb-1.5" />
              <p className="text-sm font-semibold text-[#0B172A]">Mes Cours</p>
              <p className="text-xs text-slate-500">Fiches & chapitres</p>
            </button>
            <button
              onClick={() => onNavigate('concours_blancs')}
              className="min-h-[44px] p-3 rounded-xl bg-[#F4F7FA] hover:bg-slate-200 text-left transition-colors"
            >
              <Calendar className="w-4 h-4 text-[#0D9488] mb-1.5" />
              <p className="text-sm font-semibold text-[#0B172A]">Concours Blancs</p>
              <p className="text-xs text-slate-500">Épreuves chronométrées</p>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

import React from 'react';
import { Calendar, CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import type {
  CourseDocument,
  DayPlanItem,
  NavId,
  SpacedRepetitionCard,
  SubjectName,
} from '../types';

interface PlanJ10ModuleProps {
  j10Plan: DayPlanItem[];
  activeDayNumber: number;
  courses: CourseDocument[];
  srsCards: SpacedRepetitionCard[];
  onSetActiveDay: (day: number) => void;
  onToggleTask: (day: number, taskId: string) => void;
  onAddStudyMinutes: (day: number, minutes: number) => void;
  onAdaptPlanToImported: () => void;
  onReviewSrsCard: (card: SpacedRepetitionCard, score: number) => void;
  onNavigate: (view: NavId, refId?: string) => void;
}

export const PlanJ10Module: React.FC<PlanJ10ModuleProps> = ({
  j10Plan,
  activeDayNumber,
  courses,
  srsCards,
  onSetActiveDay,
  onToggleTask,
  onAddStudyMinutes,
  onAdaptPlanToImported,
  onReviewSrsCard,
  onNavigate,
}) => {
  const selectedDay = j10Plan.find((d) => d.day === activeDayNumber) || j10Plan[0];
  const unmasteredCourses = courses.filter((c) => c.mastery < 70);
  const dueSrs = srsCards.filter((c) => c.nextReviewAt <= Date.now() || c.needsReview);

  const importedSubjects = Array.from(new Set(courses.map((c) => c.subject))) as SubjectName[];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0B172A]">Objectif Concours : J-10</h1>
          <p className="text-sm text-slate-600">
            Programme intensif adaptatif sur 10 jours et répétition espacée des notions difficiles.
          </p>
        </div>

        <button
          onClick={onAdaptPlanToImported}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0B172A] text-white text-xs sm:text-sm font-semibold hover:bg-[#142542] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-4 h-4 text-teal-400" />
          <span>Adapter aux matières importées ({importedSubjects.length})</span>
        </button>
      </div>

      {/* 10-Day Timeline Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
        {j10Plan.map((d) => {
          const isActive = d.day === selectedDay?.day;
          const pct = d.tasks.length > 0 ? Math.round((d.completedTaskIds.length / d.tasks.length) * 100) : 0;
          return (
            <button
              key={d.day}
              onClick={() => onSetActiveDay(d.day)}
              className={`p-3 rounded-xl border text-left transition-colors ${
                isActive
                  ? 'bg-[#0B172A] text-white border-[#0B172A]'
                  : 'bg-white text-[#0B172A] border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className={`text-xs font-semibold ${isActive ? 'text-teal-300' : 'text-[#0D9488]'}`}>
                Jour {d.day}
              </p>
              <p className="mt-1 font-mono text-xs tabular-nums opacity-80">{pct}%</p>
            </button>
          );
        })}
      </div>

      {selectedDay && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Day Detail */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#0D9488] font-semibold">
                  <Calendar className="w-4 h-4" />
                  <span>Jour {selectedDay.day} sur 10</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedDay.focusSubjects.join(', ')}</span>
                </div>
                <h2 className="text-xl font-bold text-[#0B172A] mt-1">{selectedDay.title}</h2>
              </div>

              <div className="text-right shrink-0">
                <p className="text-xs text-slate-500">Temps d’étude du jour</p>
                <p className="font-mono text-base font-bold text-[#0B172A] tabular-nums">
                  {selectedDay.completedMinutes} / {selectedDay.targetMinutes} min
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Enregistrer ta séance :
              </span>
              {[15, 30, 45].map((m) => (
                <button
                  key={m}
                  onClick={() => onAddStudyMinutes(selectedDay.day, m)}
                  className="min-h-[36px] px-3 py-1 rounded-lg bg-[#F4F7FA] hover:bg-slate-200 text-xs font-semibold text-[#0B172A] tabular-nums"
                >
                  +{m} min
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {selectedDay.tasks.map((task) => {
                const done = selectedDay.completedTaskIds.includes(task.id);
                return (
                  <div
                    key={task.id}
                    className="p-4 rounded-xl bg-[#F4F7FA] border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => onToggleTask(selectedDay.day, task.id)}
                        className="w-4 h-4 accent-[#0D9488] shrink-0"
                      />
                      <span
                        className={`text-sm font-medium ${
                          done ? 'line-through text-slate-400' : 'text-[#0B172A]'
                        }`}
                      >
                        {task.label}
                      </span>
                    </label>
                    <button
                      onClick={() => onNavigate(task.targetView, task.refId)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#0B172A] hover:bg-slate-100 shrink-0"
                    >
                      Lancer
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Spaced Repetition & Unmastered Lessons */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
              <div>
                <h3 className="text-base font-bold text-[#0B172A]">
                  Répétition espacée (notions à consolider)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Évalue ton rappel pour programmer automatiquement la prochaine révision.
                </p>
              </div>

              {dueSrs.length === 0 ? (
                <div className="p-4 rounded-xl bg-teal-50 text-xs font-medium text-[#0D9488] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Toutes les cartes de révision sont à jour pour aujourd’hui.</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {dueSrs.slice(0, 4).map((card) => (
                    <div key={card.id} className="p-4 rounded-xl bg-[#F4F7FA] border border-slate-200 space-y-2.5">
                      <div>
                        <p className="text-xs text-slate-500">
                          {card.subject} · Intervalle actuel {card.intervalDays} j
                        </p>
                        <p className="text-sm font-semibold text-[#0B172A]">{card.title}</p>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          onClick={() => onReviewSrsCard(card, 30)}
                          className="min-h-[36px] rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100"
                        >
                          Difficile
                        </button>
                        <button
                          onClick={() => onReviewSrsCard(card, 70)}
                          className="min-h-[36px] rounded-lg bg-amber-50 text-amber-800 text-xs font-semibold hover:bg-amber-100"
                        >
                          Moyen
                        </button>
                        <button
                          onClick={() => onReviewSrsCard(card, 95)}
                          className="min-h-[36px] rounded-lg bg-teal-50 text-[#0D9488] text-xs font-semibold hover:bg-teal-100"
                        >
                          Maîtrisé
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
              <h3 className="text-base font-bold text-[#0B172A]">Leçons non maîtrisées à revoir</h3>
              {unmasteredCourses.length === 0 ? (
                <p className="text-sm text-[#0D9488] font-medium">
                  Tous tes cours importés dépassent 70% de maîtrise.
                </p>
              ) : (
                <div className="space-y-2">
                  {unmasteredCourses.map((c) => (
                    <div key={c.id} className="flex items-center justify-between gap-2 text-sm py-1.5 border-b border-slate-100 last:border-0">
                      <div className="min-w-0">
                        <p className="font-medium text-[#0B172A] truncate">{c.title}</p>
                        <p className="text-xs text-slate-500 tabular-nums">{c.subject} · {c.mastery}%</p>
                      </div>
                      <button
                        onClick={() => onNavigate('cours', c.id)}
                        className="text-xs font-semibold text-[#0D9488] hover:underline shrink-0"
                      >
                        Revoir
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

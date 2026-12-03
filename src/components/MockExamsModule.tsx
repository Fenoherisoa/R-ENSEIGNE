import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, Play, RotateCcw } from 'lucide-react';
import type { ExerciseItem, MockExamResult } from '../types';
import { evaluateStudentAnswerOffline } from '../services/tutorEngine';

interface MockExamsModuleProps {
  exercises: ExerciseItem[];
  mockExams: MockExamResult[];
  onSaveMockExam: (result: MockExamResult) => void;
}

export const MockExamsModule: React.FC<MockExamsModuleProps> = ({
  exercises,
  mockExams,
  onSaveMockExam,
}) => {
  const [phase, setPhase] = useState<'lobby' | 'running' | 'review'>('lobby');
  const [examQuestions, setExamQuestions] = useState<ExerciseItem[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [durationMinutes, setDurationMinutes] = useState<number>(15);
  const [secondsLeft, setSecondsLeft] = useState<number>(15 * 60);
  const [startedAt, setStartedAt] = useState<number>(0);
  const [lastResult, setLastResult] = useState<MockExamResult | null>(null);

  useEffect(() => {
    if (phase !== 'running') return undefined;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const startExam = (minutes: number, count: number) => {
    const pool = [...exercises].slice(0, Math.min(count, exercises.length));
    setExamQuestions(pool);
    setAnswers({});
    setDurationMinutes(minutes);
    setSecondsLeft(minutes * 60);
    setStartedAt(Date.now());
    setLastResult(null);
    setPhase('running');
  };

  const submitExam = () => {
    const bySubject: Record<string, { correct: number; total: number }> = {};
    let correctCount = 0;

    for (const q of examQuestions) {
      const stu = answers[q.id] || '';
      const ev = evaluateStudentAnswerOffline({
        expected: q.expectedAnswer,
        studentAnswer: stu,
        commonPitfall: q.commonPitfall,
        detailedExplanation: q.detailedExplanation,
      });
      if (!bySubject[q.subject]) bySubject[q.subject] = { correct: 0, total: 0 };
      bySubject[q.subject].total += 1;
      if (ev.isCorrect) {
        correctCount += 1;
        bySubject[q.subject].correct += 1;
      }
    }

    const totalQuestions = examQuestions.length || 1;
    const scorePercent = Math.round((correctCount / totalQuestions) * 100);
    const elapsedSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));

    const result: MockExamResult = {
      id: `exam-${Date.now()}`,
      title: `Concours Blanc (${durationMinutes} min · ${examQuestions.length} épreuves)`,
      dateISO: new Date().toISOString().slice(0, 10),
      durationSeconds: elapsedSeconds,
      scorePercent,
      totalQuestions,
      correctCount,
      bySubject,
      answers,
    };

    onSaveMockExam(result);
    setLastResult(result);
    setPhase('review');
  };

  useEffect(() => {
    if (phase === 'running' && secondsLeft === 0) {
      submitExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, phase]);

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const answeredCount = useMemo(
    () => examQuestions.filter((q) => (answers[q.id] || '').trim().length > 0).length,
    [examQuestions, answers]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0B172A]">Concours Blancs chronométrés</h1>
        <p className="text-sm text-slate-600">
          Simulations en conditions réelles sans indices ni correction immédiate, avec bilan détaillé par matière.
        </p>
      </div>

      {phase === 'lobby' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 space-y-5">
            <h2 className="text-lg font-bold text-[#0B172A]">Lancer une épreuve blanche</h2>
            <p className="text-sm text-slate-600">
              Les épreuves puisent automatiquement dans tes exercices de Droit, Mathématiques,
              Français, Économie, Logique, Histoire, Géographie et Culture générale, y compris tes supports importés.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl bg-[#F4F7FA] border border-slate-200 space-y-3">
                <p className="text-sm font-bold text-[#0B172A]">Épreuve Sprint (10 min)</p>
                <p className="text-xs text-slate-600">
                  6 questions multi-matières pour tester ta rapidité.
                </p>
                <button
                  onClick={() => startExam(10, 6)}
                  disabled={exercises.length === 0}
                  className="w-full min-h-[44px] rounded-xl bg-[#0D9488] text-white text-sm font-semibold hover:bg-teal-700 inline-flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  <span>Démarrer Sprint</span>
                </button>
              </div>

              <div className="p-5 rounded-xl bg-[#0B172A] text-white space-y-3">
                <p className="text-sm font-bold">Concours Blanc Complet (25 min)</p>
                <p className="text-xs text-slate-300">
                  Toutes les questions disponibles ({exercises.length} épreuves) en mode examen.
                </p>
                <button
                  onClick={() => startExam(25, exercises.length)}
                  disabled={exercises.length === 0}
                  className="w-full min-h-[44px] rounded-xl bg-[#14B8A6] text-[#0B172A] text-sm font-bold hover:bg-teal-300 inline-flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  <span>Démarrer Complet</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
            <h2 className="text-lg font-bold text-[#0B172A]">Historique des concours blancs</h2>
            {mockExams.length === 0 ? (
              <p className="text-sm text-slate-500">
                Aucun concours blanc terminé pour l’instant. Lance ta première simulation pour obtenir ton score de départ.
              </p>
            ) : (
              <div className="space-y-2.5">
                {mockExams
                  .slice()
                  .reverse()
                  .map((exam) => (
                    <div
                      key={exam.id}
                      className="p-3.5 rounded-xl bg-[#F4F7FA] border border-slate-200 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0B172A] truncate">{exam.title}</p>
                        <p className="text-xs text-slate-500">
                          {exam.dateISO} · {exam.correctCount}/{exam.totalQuestions} justes
                        </p>
                      </div>
                      <span className="font-mono text-sm font-bold text-[#0D9488] tabular-nums">
                        {exam.scorePercent}%
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {phase === 'running' && (
        <div className="space-y-5">
          <div className="sticky top-2 z-20 bg-[#0B172A] text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 border border-slate-800">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-teal-400" />
              <div>
                <p className="text-xs text-slate-300">Temps restant</p>
                <p className="font-mono text-xl font-bold tabular-nums">{formatClock(secondsLeft)}</p>
              </div>
            </div>
            <div className="text-xs text-slate-300 tabular-nums">
              Réponses saisies : {answeredCount} / {examQuestions.length}
            </div>
            <button
              onClick={submitExam}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#14B8A6] text-[#0B172A] text-sm font-bold hover:bg-teal-300"
            >
              Terminer et corriger
            </button>
          </div>

          <div className="space-y-4">
            {examQuestions.map((q, idx) => (
              <div key={q.id} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
                <div className="text-xs text-slate-500">
                  Question {idx + 1} · {q.subject}
                </div>
                <p className="text-base font-semibold text-[#0B172A]">{q.prompt}</p>
                {q.choices && q.choices.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.choices.map((c) => {
                      const active = answers[q.id] === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: c }))}
                          className={`min-h-[44px] text-left px-4 py-2.5 rounded-xl border text-sm transition-colors ${
                            active
                              ? 'bg-[#0B172A] text-white border-[#0B172A]'
                              : 'bg-[#F4F7FA] text-[#0B172A] border-slate-200 hover:bg-slate-200'
                          }`}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <textarea
                    rows={3}
                    value={answers[q.id] || ''}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Ta réponse..."
                    className="w-full p-3 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {phase === 'review' && lastResult && (
        <div className="space-y-6">
          <div className="bg-[#0B172A] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-teal-300 text-xs font-semibold">
                <Award className="w-4 h-4" />
                <span>Résultat enregistré localement</span>
              </div>
              <h2 className="text-2xl font-bold tabular-nums">
                Score global : {lastResult.scorePercent}% ({lastResult.correctCount} / {lastResult.totalQuestions})
              </h2>
              <p className="text-sm text-slate-300 tabular-nums">
                Durée réelle : {Math.floor(lastResult.durationSeconds / 60)} min {lastResult.durationSeconds % 60} s
              </p>
            </div>
            <button
              onClick={() => setPhase('lobby')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14B8A6] text-[#0B172A] text-sm font-bold hover:bg-teal-300 inline-flex items-center gap-2 self-start sm:self-auto"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Nouveau concours blanc</span>
            </button>
          </div>

          {/* Breakdown by Subject */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
            <h3 className="text-base font-bold text-[#0B172A]">Détail par matière</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {Object.entries(lastResult.bySubject).map(([subj, stat]) => {
                const s = stat as { correct: number; total: number };
                return (
                  <div key={subj} className="p-4 rounded-xl bg-[#F4F7FA] border border-slate-200">
                    <p className="text-sm font-semibold text-[#0B172A]">{subj}</p>
                    <p className="mt-1 font-mono text-lg font-bold text-[#0D9488] tabular-nums">
                      {s.correct} / {s.total}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Per-question review */}
          <div className="space-y-3">
            {examQuestions.map((q, idx) => {
              const stu = lastResult.answers[q.id] || 'Aucune réponse';
              const ev = evaluateStudentAnswerOffline({
                expected: q.expectedAnswer,
                studentAnswer: stu,
                commonPitfall: q.commonPitfall,
                detailedExplanation: q.detailedExplanation,
              });
              return (
                <div key={q.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-500">
                      Question {idx + 1} · {q.subject}
                    </span>
                    <span
                      className={`font-semibold inline-flex items-center gap-1 ${
                        ev.isCorrect ? 'text-[#0D9488]' : 'text-red-600'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {ev.isCorrect ? 'Validé' : 'Erreur'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#0B172A]">{q.prompt}</p>
                  <p className="text-xs text-slate-600">Ta réponse : {stu}</p>
                  <p className="text-xs font-semibold text-[#0D9488]">
                    {q.answerSource === 'document_officiel'
                      ? 'Corrigé officiel : '
                      : 'Correction pédagogique : '}
                    {q.expectedAnswer}
                  </p>
                  <p className="text-xs text-slate-600">{q.detailedExplanation}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

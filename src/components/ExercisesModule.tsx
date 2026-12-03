import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Headphones,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';
import type { ExerciseAttempt, ExerciseItem, ExerciseType } from '../types';
import { evaluateStudentAnswerOffline } from '../services/tutorEngine';

interface ExercisesModuleProps {
  exercises: ExerciseItem[];
  attempts: ExerciseAttempt[];
  canUseGeminiOnline: boolean;
  onRecordAttempt: (attempt: ExerciseAttempt, exercise: ExerciseItem) => void;
  onSpeakText: (title: string, text: string) => void;
}

const TYPE_LABELS: Record<ExerciseType, string> = {
  qcm: 'QCM',
  vrai_faux: 'Vrai ou faux',
  question_ouverte: 'Question ouverte',
  calcul: 'Exercice de calcul',
  probleme_math: 'Problème mathématique',
  logique: 'Logique',
  dissertation: 'Dissertation',
};

export const ExercisesModule: React.FC<ExercisesModuleProps> = ({
  exercises,
  attempts,
  canUseGeminiOnline,
  onRecordAttempt,
  onSpeakText,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<string>('Toutes');
  const [typeFilter, setTypeFilter] = useState<string>('Tous');
  const [selectedId, setSelectedId] = useState<string>(exercises[0]?.id || '');
  const [studentAnswer, setStudentAnswer] = useState<string>('');
  const [showHint, setShowHint] = useState(false);
  const [checking, setChecking] = useState(false);
  const [evalResult, setEvalResult] = useState<{
    isCorrect: boolean;
    score: number;
    detectedErrors: string[];
    feedback: string;
    alternative?: string;
    malagasyTip?: string;
  } | null>(null);

  const subjects = useMemo(
    () => ['Toutes', ...Array.from(new Set(exercises.map((e) => e.subject)))],
    [exercises]
  );

  const types = useMemo(
    () => ['Tous', ...Array.from(new Set(exercises.map((e) => e.type)))],
    [exercises]
  );

  const filtered = useMemo(() => {
    return exercises.filter((e) => {
      const mS = subjectFilter === 'Toutes' || e.subject === subjectFilter;
      const mT = typeFilter === 'Tous' || e.type === typeFilter;
      return mS && mT;
    });
  }, [exercises, subjectFilter, typeFilter]);

  const active =
    filtered.find((e) => e.id === selectedId) || filtered[0] || exercises[0] || null;

  const selectExercise = (ex: ExerciseItem) => {
    setSelectedId(ex.id);
    setStudentAnswer('');
    setShowHint(false);
    setEvalResult(null);
  };

  const handleSubmitAnswer = async () => {
    if (!active || !studentAnswer.trim() || checking) return;
    setChecking(true);

    try {
      let result = evaluateStudentAnswerOffline({
        expected: active.expectedAnswer,
        studentAnswer,
        commonPitfall: active.commonPitfall,
        detailedExplanation: active.detailedExplanation,
      });

      let altMethod: string | undefined;
      let mgTip: string | undefined;

      // For open/dissertation questions when online, enrich error detection with Gemini
      if (
        canUseGeminiOnline &&
        (active.type === 'question_ouverte' || active.type === 'dissertation')
      ) {
        try {
          const res = await fetch('/api/tutor/evaluate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              promptText: active.prompt,
              expectedAnswer: active.expectedAnswer,
              studentAnswer,
            }),
          });
          if (res.ok) {
            const json = (await res.json()) as {
              data: {
                score: number;
                isCorrect: boolean;
                detectedErrors: string[];
                whyWrong: string;
                detailedExplanation: string;
                alternativeMethod?: string;
                malagasyTip?: string;
              };
            };
            result = {
              score: json.data.score,
              isCorrect: json.data.isCorrect,
              detectedErrors: json.data.detectedErrors,
              feedback: `${json.data.whyWrong} ${json.data.detailedExplanation}`,
            };
            altMethod = json.data.alternativeMethod;
            mgTip = json.data.malagasyTip;
          }
        } catch {
          // Keep offline result
        }
      }

      setEvalResult({ ...result, alternative: altMethod, malagasyTip: mgTip });

      const attempt: ExerciseAttempt = {
        id: `att-${Date.now()}`,
        exerciseId: active.id,
        subject: active.subject,
        type: active.type,
        studentAnswer,
        isCorrect: result.isCorrect,
        score: result.score,
        detectedErrors: result.detectedErrors,
        timestamp: Date.now(),
      };
      onRecordAttempt(attempt, active);
    } finally {
      setChecking(false);
    }
  };

  const loadSimilarExercise = () => {
    if (!active) return;
    const sameSubject = exercises.filter(
      (e) => e.id !== active.id && (e.subject === active.subject || e.type === active.type)
    );
    const next = sameSubject[0] || exercises.find((e) => e.id !== active.id);
    if (next) selectExercise(next);
  };

  const lastAttemptForActive = active
    ? attempts.filter((a) => a.exerciseId === active.id).slice(-1)[0]
    : undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0B172A]">Bibliothèque d’exercices</h1>
        <p className="text-sm text-slate-600">
          Réponds d’abord par toi-même, enregistre ta tentative, puis compare avec le corrigé et l’analyse des erreurs.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Matière</label>
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm"
          >
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Type d’exercice</label>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm"
          >
            {types.map((t) => (
              <option key={t} value={t}>
                {t === 'Tous' ? 'Tous les types' : TYPE_LABELS[t as ExerciseType] || t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* List */}
        <aside className="lg:col-span-4 space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
          {filtered.map((ex) => {
            const done = attempts.some((a) => a.exerciseId === ex.id);
            const ok = attempts.some((a) => a.exerciseId === ex.id && a.isCorrect);
            const isSelected = active?.id === ex.id;
            return (
              <button
                key={ex.id}
                onClick={() => selectExercise(ex)}
                className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                  isSelected
                    ? 'bg-[#0B172A] text-white border-[#0B172A]'
                    : 'bg-white text-[#0B172A] border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className={`text-xs flex items-center gap-1.5 ${isSelected ? 'text-teal-300' : 'text-slate-500'}`}>
                  <span>{ex.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span>{TYPE_LABELS[ex.type]}</span>
                  {done && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{ok ? 'Réussi' : 'À revoir'}</span>
                    </>
                  )}
                </div>
                <p className="mt-1 font-semibold text-sm">{ex.title}</p>
              </button>
            );
          })}
        </aside>

        {/* Active Workspace */}
        <main className="lg:col-span-8">
          {!active ? (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 text-sm text-slate-500">
              Aucun exercice disponible pour ce filtre.
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 space-y-6">
              <div className="space-y-1.5 pb-4 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{active.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span>{TYPE_LABELS[active.type]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">Difficulté {active.difficulty}</span>
                  {lastAttemptForActive && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums font-medium text-[#0D9488]">
                        Dernier score : {lastAttemptForActive.score}%
                      </span>
                    </>
                  )}
                </div>
                <h2 className="text-xl font-bold text-[#0B172A]">{active.title}</h2>
              </div>

              <div className="p-5 rounded-xl bg-[#F4F7FA] border border-slate-200">
                <p className="text-base font-medium text-[#0B172A] leading-relaxed">{active.prompt}</p>
              </div>

              {/* Answer Input Area */}
              {active.choices && active.choices.length > 0 ? (
                <div className="space-y-2.5">
                  {active.choices.map((choice) => {
                    const selected = studentAnswer === choice;
                    return (
                      <button
                        key={choice}
                        type="button"
                        onClick={() => setStudentAnswer(choice)}
                        className={`w-full min-h-[44px] text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${
                          selected
                            ? 'bg-[#0B172A] text-white border-[#0B172A]'
                            : 'bg-white text-[#0B172A] border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {choice}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Ta réponse (brouillon ou réponse finale)
                  </label>
                  <textarea
                    rows={active.type === 'dissertation' || active.type === 'question_ouverte' ? 5 : 2}
                    value={studentAnswer}
                    onChange={(e) => setStudentAnswer(e.target.value)}
                    placeholder="Saisis ta réponse ici avant d'afficher la correction..."
                    className="w-full p-3.5 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  />
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => void handleSubmitAnswer()}
                  disabled={!studentAnswer.trim() || checking}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0D9488] text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50"
                >
                  {checking ? 'Analyse en cours...' : 'Valider ma réponse et voir la correction'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F4F7FA] text-[#0B172A] text-sm font-medium hover:bg-slate-200 inline-flex items-center gap-2"
                >
                  <Lightbulb className="w-4 h-4 text-amber-600" />
                  <span>{showHint ? 'Masquer l’indice' : 'Indice sans réponse'}</span>
                </button>

                {evalResult && (
                  <button
                    type="button"
                    onClick={() => {
                      setStudentAnswer('');
                      setEvalResult(null);
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Recommencer</span>
                  </button>
                )}
              </div>

              {showHint && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-950">
                  <span className="font-semibold">Indice pédagogique : </span>
                  {active.hint}
                </div>
              )}

              {/* Correction & Error Analysis */}
              {evalResult && (
                <div className="space-y-4 pt-4 border-t border-slate-200">
                  <div
                    className={`p-4 rounded-xl border flex items-start gap-3 ${
                      evalResult.isCorrect
                        ? 'bg-teal-50 border-teal-200 text-teal-950'
                        : 'bg-red-50 border-red-200 text-red-950'
                    }`}
                  >
                    {evalResult.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-sm">
                          {evalResult.isCorrect ? 'Réponse validée' : 'À retravailler'}
                        </p>
                        <span className="font-mono text-sm font-bold tabular-nums">
                          Score : {evalResult.score}%
                        </span>
                      </div>
                      <p className="text-sm">{evalResult.feedback}</p>
                    </div>
                  </div>

                  {evalResult.detectedErrors.length > 0 && (
                    <div className="p-4 rounded-xl bg-[#F4F7FA] border border-slate-200 space-y-1.5">
                      <p className="text-xs font-semibold text-red-700">Erreurs / points de vigilance détectés</p>
                      <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                        {evalResult.detectedErrors.map((err, i) => (
                          <li key={i}>{err}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Strict distinction between Official Key vs Pedagogical Calculation */}
                  <div className="p-5 rounded-xl bg-white border border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#0D9488]">
                        {active.answerSource === 'document_officiel'
                          ? 'Corrigé officiel présent dans le document'
                          : 'Correction pédagogique calculée (R-ENSEIGNE)'}
                      </p>
                      <button
                        onClick={() =>
                          onSpeakText(
                            `Correction — ${active.title}`,
                            `Réponse attendue : ${active.expectedAnswer}. Explication : ${active.detailedExplanation}`
                          )
                        }
                        className="text-xs font-semibold text-[#0B172A] hover:underline inline-flex items-center gap-1.5"
                      >
                        <Headphones className="w-3.5 h-3.5 text-[#0D9488]" />
                        <span>Écouter la correction</span>
                      </button>
                    </div>

                    <p className="text-sm font-semibold text-[#0B172A]">
                      Réponse attendue : {active.expectedAnswer}
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {active.detailedExplanation}
                    </p>
                    {active.formulaUsed && (
                      <p className="font-mono text-xs bg-[#F4F7FA] p-2.5 rounded-lg text-[#0B172A]">
                        Formule : {active.formulaUsed}
                      </p>
                    )}
                    <p className="text-sm text-slate-700">
                      <span className="font-semibold text-[#0B172A]">Autre méthode : </span>
                      {evalResult.alternative || active.alternativeMethod}
                    </p>
                    <div className="p-3.5 rounded-xl bg-[#0B172A] text-white text-sm">
                      <span className="block text-xs font-semibold text-teal-300 mb-0.5">
                        Fanazavana amin’ny teny malagasy
                      </span>
                      {evalResult.malagasyTip || active.malagasyNote}
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={loadSimilarExercise}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0B172A] text-white text-sm font-medium hover:bg-[#142542]"
                    >
                      Proposer un exercice similaire
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Calculator, CheckCircle2, Headphones, HelpCircle } from 'lucide-react';
import { MATH_TOPICS } from '../data/mathAcademyData';
import type { MathTopic } from '../types';

interface MathAcademyModuleProps {
  onSpeakText: (title: string, text: string) => void;
  onRecordMathMastery: (topic: MathTopic, score: number) => void;
}

export const MathAcademyModule: React.FC<MathAcademyModuleProps> = ({
  onSpeakText,
  onRecordMathMastery,
}) => {
  const [activeId, setActiveId] = useState<string>(MATH_TOPICS[0].id);
  const [guidedInputs, setGuidedInputs] = useState<Record<number, string>>({});
  const [guidedFeedback, setGuidedFeedback] = useState<Record<number, boolean | null>>({});
  const [showGuidedHint, setShowGuidedHint] = useState<Record<number, boolean>>({});
  const [autoInput, setAutoInput] = useState('');
  const [autoChecked, setAutoChecked] = useState<boolean | null>(null);
  const [showAutonomousSolution, setShowAutonomousSolution] = useState(false);

  // Interactive sandbox parameters
  const [simA, setSimA] = useState(12);
  const [simB, setSimB] = useState(84);
  const [simC, setSimC] = useState(35);

  const topic = MATH_TOPICS.find((t) => t.id === activeId) || MATH_TOPICS[0];

  const selectTopic = (id: string) => {
    setActiveId(id);
    setGuidedInputs({});
    setGuidedFeedback({});
    setShowGuidedHint({});
    setAutoInput('');
    setAutoChecked(null);
    setShowAutonomousSolution(false);
  };

  const checkGuidedStep = (idx: number, expected: string) => {
    const val = (guidedInputs[idx] || '').trim().replace(',', '.');
    const ok = val.toLowerCase() === expected.toLowerCase();
    setGuidedFeedback((prev) => ({ ...prev, [idx]: ok }));
  };

  const checkAutonomous = () => {
    const cleanStu = autoInput.trim().replace(',', '.').replace(/\s+/g, '');
    const cleanExp = topic.autonomousExercise.expectedNumericOrText.trim().replace(',', '.').replace(/\s+/g, '');
    const ok = cleanStu.toLowerCase() === cleanExp.toLowerCase();
    setAutoChecked(ok);
    setShowAutonomousSolution(true);
    onRecordMathMastery(topic, ok ? 100 : 40);
  };

  const simResult = simA !== 0 ? ((simB * simC) / simA).toFixed(2).replace(/\.?0+$/, '') : '—';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0B172A]">Module Mathématiques</h1>
        <p className="text-sm text-slate-600">
          Les 12 notions indispensables des concours, axées sur la compréhension du raisonnement étape par étape.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 12 Topics Navigation */}
        <aside className="lg:col-span-4 space-y-2">
          {MATH_TOPICS.map((t) => {
            const selected = t.id === topic.id;
            return (
              <button
                key={t.id}
                onClick={() => selectTopic(t.id)}
                className={`w-full text-left px-4 py-3 rounded-xl border transition-colors flex items-center justify-between gap-2 ${
                  selected
                    ? 'bg-[#0B172A] text-white border-[#0B172A]'
                    : 'bg-white text-[#0B172A] border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="min-w-0">
                  <p className={`text-xs ${selected ? 'text-teal-300' : 'text-slate-500'}`}>
                    {String(t.order).padStart(2, '0')}. Notion clé
                  </p>
                  <p className="text-sm font-semibold truncate">{t.title}</p>
                </div>
              </button>
            );
          })}
        </aside>

        {/* 7-Stage Pedagogical Sheet */}
        <main className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <p className="text-xs font-semibold text-[#0D9488]">
                  Module {topic.order} / 12
                </p>
                <h2 className="text-2xl font-bold text-[#0B172A]">{topic.title}</h2>
                <p className="text-sm text-slate-500">{topic.subtitle}</p>
              </div>

              <button
                onClick={() =>
                  onSpeakText(
                    `Mathématiques — ${topic.title}`,
                    `${topic.definition}. Formule : ${topic.spokenFormula}. Raisonnement : ${topic.reasoningPrinciple}`
                  )
                }
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0D9488] text-white text-sm font-semibold hover:bg-teal-700 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Headphones className="w-4 h-4" />
                <span>Écouter la notion</span>
              </button>
            </div>

            {/* 1. Définition */}
            <section className="space-y-2">
              <h3 className="text-base font-bold text-[#0B172A]">1. Définition</h3>
              <p className="text-[15px] leading-relaxed text-slate-700">{topic.definition}</p>
              <div className="p-4 rounded-xl bg-[#F4F7FA] border border-slate-200">
                <p className="text-xs font-semibold text-[#0D9488] mb-1">Principe de raisonnement</p>
                <p className="text-sm text-[#0B172A] leading-relaxed">{topic.reasoningPrinciple}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0B172A] text-white text-sm">
                <span className="text-xs font-semibold text-teal-300 block mb-0.5">
                  Fanazavana amin’ny teny malagasy
                </span>
                {topic.malagasyNote}
              </div>
            </section>

            {/* 2. Formule + 3. Signification de chaque symbole */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl bg-[#0B172A] text-white space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-teal-300">2. Formule</h3>
                  <button
                    onClick={() => onSpeakText(`Formule — ${topic.title}`, topic.spokenFormula)}
                    className="text-xs text-slate-300 hover:text-white inline-flex items-center gap-1"
                  >
                    <Headphones className="w-3.5 h-3.5" />
                    <span>Dire à voix haute</span>
                  </button>
                </div>
                <p className="font-mono text-base sm:text-lg font-semibold text-white">
                  {topic.formula}
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Lecture orale : « {topic.spokenFormula} »
                </p>
              </div>

              <div className="p-5 rounded-xl bg-[#F4F7FA] border border-slate-200 space-y-2.5">
                <h3 className="text-sm font-semibold text-[#0B172A]">
                  3. Signification de chaque symbole
                </h3>
                <div className="space-y-2">
                  {topic.symbols.map((sym) => (
                    <div key={sym.symbol} className="flex items-start gap-2.5 text-sm">
                      <span className="font-mono font-semibold text-[#0D9488] min-w-[64px]">
                        {sym.symbol}
                      </span>
                      <span className="text-slate-700">{sym.meaning}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Interactive Visual Sandbox for Ratio / Proportion / Rule of Three */}
            <section className="p-5 rounded-xl border border-slate-200 bg-white space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0B172A]">
                <Calculator className="w-4 h-4 text-[#0D9488]" />
                <span>Atelier interactif de vérification (passage à l’unité : x = (b × c) / a)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Valeur a</label>
                  <input
                    type="number"
                    value={simA}
                    onChange={(e) => setSimA(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-[#F4F7FA] font-mono text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Correspond à b</label>
                  <input
                    type="number"
                    value={simB}
                    onChange={(e) => setSimB(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-[#F4F7FA] font-mono text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Nouveau c</label>
                  <input
                    type="number"
                    value={simC}
                    onChange={(e) => setSimC(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-[#F4F7FA] font-mono text-sm tabular-nums"
                  />
                </div>
                <div className="p-2.5 rounded-lg bg-[#0B172A] text-white text-center">
                  <span className="block text-[11px] text-teal-300">Résultat x</span>
                  <span className="font-mono font-bold text-base tabular-nums">{simResult}</span>
                </div>
              </div>
            </section>

            {/* 4. Exemple résolu */}
            <section className="space-y-3">
              <h3 className="text-base font-bold text-[#0B172A]">4. Exemple résolu</h3>
              <p className="text-sm font-medium text-[#0B172A] bg-[#F4F7FA] p-4 rounded-xl">
                {topic.solvedExample.statement}
              </p>
              <div className="space-y-2 pl-1">
                {topic.solvedExample.steps.map((st, idx) => (
                  <p key={idx} className="text-sm text-slate-700 leading-relaxed">
                    {st}
                  </p>
                ))}
                <p className="text-sm font-semibold text-[#0D9488] pt-1">
                  Conclusion : {topic.solvedExample.conclusion}
                </p>
              </div>
            </section>

            {/* 5. Exercice guidé */}
            <section className="p-5 rounded-xl bg-[#F4F7FA] border border-slate-200 space-y-4">
              <h3 className="text-base font-bold text-[#0B172A]">5. Exercice guidé étape par étape</h3>
              <p className="text-sm font-medium text-[#0B172A]">{topic.guidedExercise.statement}</p>
              <div className="space-y-4">
                {topic.guidedExercise.stepPrompts.map((step, idx) => {
                  const status = guidedFeedback[idx];
                  return (
                    <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5">
                      <p className="text-sm font-medium text-[#0B172A]">
                        Étape {idx + 1} : {step.prompt}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="text"
                          value={guidedInputs[idx] || ''}
                          onChange={(e) =>
                            setGuidedInputs((prev) => ({ ...prev, [idx]: e.target.value }))
                          }
                          placeholder="Ta valeur..."
                          className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 bg-[#F4F7FA] font-mono text-sm w-40"
                        />
                        <button
                          onClick={() => checkGuidedStep(idx, step.expected)}
                          className="min-h-[40px] px-4 py-1.5 rounded-lg bg-[#0D9488] text-white text-xs font-semibold hover:bg-teal-700"
                        >
                          Vérifier l’étape
                        </button>
                        <button
                          onClick={() =>
                            setShowGuidedHint((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                          className="min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium inline-flex items-center gap-1"
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>Indice</span>
                        </button>
                      </div>
                      {showGuidedHint[idx] && (
                        <p className="text-xs text-amber-800 bg-amber-50 p-2.5 rounded-lg">
                          Indice : {step.hint}
                        </p>
                      )}
                      {status === true && (
                        <p className="text-xs font-semibold text-[#0D9488] inline-flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Exact ! Passe à l’étape suivante.
                        </p>
                      )}
                      {status === false && (
                        <p className="text-xs font-semibold text-red-600">
                          Pas tout à fait. Regarde l’indice ou revois l’opération.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 6. Exercice autonome & 7. Correction expliquée */}
            <section className="p-5 rounded-xl border border-slate-200 space-y-4">
              <h3 className="text-base font-bold text-[#0B172A]">6. Exercice autonome</h3>
              <p className="text-sm font-medium text-[#0B172A]">
                {topic.autonomousExercise.statement}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={autoInput}
                  onChange={(e) => setAutoInput(e.target.value)}
                  placeholder={`Réponse${topic.autonomousExercise.unit ? ` (en ${topic.autonomousExercise.unit})` : ''}...`}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-[#F4F7FA] font-mono text-sm w-56"
                />
                <button
                  onClick={checkAutonomous}
                  disabled={!autoInput.trim()}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0B172A] text-white text-sm font-semibold hover:bg-[#142542] disabled:opacity-50"
                >
                  Valider ma réponse
                </button>
                <button
                  onClick={() => setShowAutonomousSolution((v) => !v)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F4F7FA] text-[#0B172A] text-xs font-semibold hover:bg-slate-200"
                >
                  {showAutonomousSolution ? 'Masquer la correction' : 'Voir 7. Correction expliquée'}
                </button>
              </div>

              {autoChecked !== null && (
                <p
                  className={`text-sm font-semibold ${
                    autoChecked ? 'text-[#0D9488]' : 'text-red-600'
                  }`}
                >
                  {autoChecked
                    ? 'Bravo ! Résultat exact enregistré dans tes statistiques.'
                    : `Réponse attendue : ${topic.autonomousExercise.expectedNumericOrText} ${topic.autonomousExercise.unit || ''}. Lis attentivement la correction ci-dessous.`}
                </p>
              )}

              {showAutonomousSolution && (
                <div className="p-5 rounded-xl bg-[#F4F7FA] border border-slate-200 space-y-3">
                  <h4 className="text-sm font-bold text-[#0B172A]">7. Correction expliquée</h4>
                  {topic.autonomousExercise.explainedCorrection.map((line, i) => (
                    <p key={i} className="text-sm text-slate-700">
                      {line}
                    </p>
                  ))}
                  <p className="text-sm text-slate-700">
                    <span className="font-semibold text-[#0B172A]">Méthode alternative : </span>
                    {topic.autonomousExercise.alternativeMethod}
                  </p>
                  <p className="text-xs text-amber-800 bg-amber-50 p-3 rounded-lg">
                    <span className="font-semibold">Piège à éviter : </span>
                    {topic.autonomousExercise.pitfall}
                  </p>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

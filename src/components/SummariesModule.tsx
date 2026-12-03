import React, { useState } from 'react';
import { Check, Edit3, FileDown, Headphones } from 'lucide-react';
import type { CourseSummary } from '../types';
import { exportSummaryToPDF } from '../services/pdfExporter';

interface SummariesModuleProps {
  summaries: CourseSummary[];
  initialCourseId?: string;
  onSaveSummary: (summary: CourseSummary) => void;
  onSpeakText: (title: string, text: string) => void;
}

export const SummariesModule: React.FC<SummariesModuleProps> = ({
  summaries,
  initialCourseId,
  onSaveSummary,
  onSpeakText,
}) => {
  const initialSummary =
    summaries.find((s) => s.courseId === initialCourseId) || summaries[0];
  const [selectedId, setSelectedId] = useState<string>(initialSummary?.id || '');
  const [editing, setEditing] = useState(false);
  const [draftShort, setDraftShort] = useState('');
  const [draftFull, setDraftFull] = useState('');
  const [draftMemory, setDraftMemory] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const active = summaries.find((s) => s.id === selectedId) || summaries[0] || null;

  const startEdit = () => {
    if (!active) return;
    setDraftShort(active.shortSummary);
    setDraftFull(active.fullSummary);
    setDraftMemory(active.memorySheet);
    setEditing(true);
  };

  const commitEdit = () => {
    if (!active) return;
    const updated: CourseSummary = {
      ...active,
      shortSummary: draftShort,
      fullSummary: draftFull,
      memorySheet: draftMemory,
      updatedAt: Date.now(),
    };
    onSaveSummary(updated);
    setEditing(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0B172A]">Mes Résumés & Fiches</h1>
        <p className="text-sm text-slate-600">
          Fiches structurées modifiables, écoute vocale et exportation en PDF hors ligne.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 space-y-2.5">
          {summaries.map((sum) => {
            const isSelected = active?.id === sum.id;
            return (
              <button
                key={sum.id}
                onClick={() => {
                  setSelectedId(sum.id);
                  setEditing(false);
                }}
                className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                  isSelected
                    ? 'bg-[#0B172A] text-white border-[#0B172A]'
                    : 'bg-white text-[#0B172A] border-slate-200 hover:border-slate-300'
                }`}
              >
                <p className={`text-xs ${isSelected ? 'text-teal-300' : 'text-slate-500'}`}>
                  {sum.subject}
                </p>
                <p className="mt-1 text-sm font-semibold">{sum.title}</p>
              </button>
            );
          })}
        </aside>

        <main className="lg:col-span-8">
          {!active ? (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 text-sm text-slate-500">
              Aucune fiche disponible. Importe d’abord un cours.
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <p className="text-xs font-semibold text-[#0D9488]">{active.subject}</p>
                  <h2 className="text-xl font-bold text-[#0B172A] mt-0.5">{active.title}</h2>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() =>
                      onSpeakText(
                        active.title,
                        `${active.shortSummary}. Points essentiels : ${active.keyTakeaways.join('. ')}`
                      )
                    }
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#F4F7FA] text-[#0B172A] text-xs font-semibold hover:bg-slate-200 inline-flex items-center gap-1.5"
                  >
                    <Headphones className="w-4 h-4 text-[#0D9488]" />
                    <span>Écouter</span>
                  </button>

                  {!editing ? (
                    <button
                      onClick={startEdit}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#F4F7FA] text-[#0B172A] text-xs font-semibold hover:bg-slate-200 inline-flex items-center gap-1.5"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Modifier</span>
                    </button>
                  ) : (
                    <button
                      onClick={commitEdit}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-semibold hover:bg-teal-700 inline-flex items-center gap-1.5"
                    >
                      <Check className="w-4 h-4" />
                      <span>Enregistrer</span>
                    </button>
                  )}

                  <button
                    onClick={() => exportSummaryToPDF(active)}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0B172A] text-white text-xs font-semibold hover:bg-[#142542] inline-flex items-center gap-1.5"
                  >
                    <FileDown className="w-4 h-4 text-teal-400" />
                    <span>Exporter en PDF</span>
                  </button>
                </div>
              </div>

              {savedNotice && (
                <div className="p-3 rounded-xl bg-teal-50 text-xs font-semibold text-[#0D9488]">
                  Modifications enregistrées localement dans la base hors ligne.
                </div>
              )}

              {editing ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Résumé court
                    </label>
                    <textarea
                      rows={3}
                      value={draftShort}
                      onChange={(e) => setDraftShort(e.target.value)}
                      className="w-full p-3 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Résumé complet
                    </label>
                    <textarea
                      rows={6}
                      value={draftFull}
                      onChange={(e) => setDraftFull(e.target.value)}
                      className="w-full p-3 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Fiche de mémorisation
                    </label>
                    <textarea
                      rows={4}
                      value={draftMemory}
                      onChange={(e) => setDraftMemory(e.target.value)}
                      className="w-full p-3 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <section className="space-y-1.5">
                    <h3 className="text-sm font-bold text-[#0D9488]">Résumé court</h3>
                    <p className="text-sm text-slate-700 leading-relaxed">{active.shortSummary}</p>
                  </section>

                  <section className="space-y-1.5">
                    <h3 className="text-sm font-bold text-[#0B172A]">Résumé complet</h3>
                    <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                      {active.fullSummary}
                    </p>
                  </section>

                  <section className="p-4 rounded-xl bg-[#F4F7FA] border border-slate-200 space-y-1.5">
                    <h3 className="text-sm font-bold text-[#0B172A]">Fiche de mémorisation</h3>
                    <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                      {active.memorySheet}
                    </p>
                  </section>

                  <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border border-slate-200 space-y-2">
                      <h3 className="text-sm font-bold text-[#0B172A]">Mots-clés et définitions</h3>
                      <div className="space-y-2">
                        {active.keywords.map((kw, i) => (
                          <div key={i} className="text-sm">
                            <span className="font-semibold text-[#0D9488]">{kw.term} : </span>
                            <span className="text-slate-700">{kw.definition}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200 space-y-2">
                      <h3 className="text-sm font-bold text-[#0B172A]">Formules importantes</h3>
                      {active.formulas.length === 0 ? (
                        <p className="text-xs text-slate-500">Aucune formule mathématique associée à ce cours.</p>
                      ) : (
                        <ul className="space-y-1.5 font-mono text-xs text-[#0B172A]">
                          {active.formulas.map((f, i) => (
                            <li key={i} className="p-2 rounded bg-[#F4F7FA]">
                              {f}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </section>

                  <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border border-slate-200 space-y-2">
                      <h3 className="text-sm font-bold text-[#0B172A]">
                        Questions susceptibles de tomber au concours
                      </h3>
                      <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                        {active.likelyExamQuestions.map((q, i) => (
                          <li key={i}>{q}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                      <h3 className="text-sm font-bold text-amber-950">Pièges à éviter</h3>
                      <ul className="list-disc pl-5 text-sm text-amber-950 space-y-1">
                        {active.pitfalls.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  </section>

                  <section className="p-4 rounded-xl bg-[#0B172A] text-white space-y-2">
                    <h3 className="text-sm font-bold text-teal-300">Points essentiels à retenir</h3>
                    <ul className="list-disc pl-5 text-sm text-slate-200 space-y-1">
                      {active.keyTakeaways.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </section>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

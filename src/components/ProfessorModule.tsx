import React, { useState } from 'react';
import { GraduationCap, Headphones, HelpCircle, Plane, Send, Sparkles } from 'lucide-react';
import type { CourseDocument, ExplanationLevel, TutorMessage } from '../types';
import { askIntelligentTutor } from '../services/tutorEngine';

interface ProfessorModuleProps {
  courses: CourseDocument[];
  initialCourseId?: string;
  preferredLevel: ExplanationLevel;
  includeMalagasy: boolean;
  canUseGeminiOnline: boolean;
  onSpeakText: (title: string, text: string) => void;
}

export const ProfessorModule: React.FC<ProfessorModuleProps> = ({
  courses,
  initialCourseId,
  preferredLevel,
  includeMalagasy,
  canUseGeminiOnline,
  onSpeakText,
}) => {
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    initialCourseId || courses[0]?.id || ''
  );
  const [level, setLevel] = useState<ExplanationLevel>(preferredLevel);
  const [withMalagasy, setWithMalagasy] = useState<boolean>(includeMalagasy);
  const [exerciseMode, setExerciseMode] = useState<boolean>(false);
  const [allowDirectAnswer, setAllowDirectAnswer] = useState<boolean>(false);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);

  const activeCourse = courses.find((c) => c.id === selectedCourseId);

  const [messages, setMessages] = useState<TutorMessage[]>([
    {
      id: 'welcome-tutor',
      role: 'tutor',
      content:
        'Bonjour ! Je suis ton professeur personnel R-ENSEIGNE. Choisis un cours ci-dessus, règle ton niveau (Débutant, Intermédiaire ou Avancé) et pose-moi ta question, demande une explication en malagasy, ou soumets ta réponse pour que j’identifie les erreurs.',
      simpleReformulation:
        'Je fonctionne pleinement hors ligne grâce aux supports importés et à mes algorithmes pédagogiques, et j’active Gemini en renfort lorsque tu es connecté.',
      malagasyNote:
        'Tongasoa ! Afaka manontany izay lesona tsy mazava ianao amin’ny teny frantsay na malagasy, na dia tsy misy Internet aza.',
      sourcedFromCourse: false,
      sourceLabel: 'Accueil pédagogique R-ENSEIGNE',
      timestamp: Date.now(),
    },
  ]);

  const sendPrompt = async (customText?: string, forceDirectAnswer?: boolean) => {
    const text = (customText ?? question).trim();
    if (!text || loading) return;

    const userMsg: TutorMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setQuestion('');
    setLoading(true);

    try {
      const reply = await askIntelligentTutor({
        question: text,
        course: activeCourse,
        level,
        includeMalagasy: withMalagasy,
        exerciseMode,
        allowDirectAnswer: forceDirectAnswer ?? allowDirectAnswer,
        canUseGeminiOnline,
      });
      setMessages((prev) => [...prev, reply]);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      label: 'Expliquer la leçon progressivement',
      prompt: `Explique-moi progressivement les notions essentielles de « ${activeCourse?.title || 'ce cours'} ».`,
    },
    {
      label: 'Reformuler simplement',
      prompt: `Reformule en français très simple les notions difficiles de « ${activeCourse?.title || 'ce cours'} ».`,
    },
    {
      label: 'Exemple concret & pièges',
      prompt: `Donne un exemple concret de concours et les pièges à éviter sur « ${activeCourse?.title || 'ce cours'} ».`,
    },
    {
      label: 'Question de compréhension',
      prompt: `Pose-moi une question de compréhension tirée uniquement du cours « ${activeCourse?.title || 'ce cours'} » et évalue mon niveau.`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0B172A]">Mon Professeur</h1>
          <p className="text-sm text-slate-600">
            Explications progressives en français et malagasy, méthode guidée sans tricher, et détection d’erreurs.
          </p>
        </div>
        <div className="text-xs font-medium text-slate-600 inline-flex items-center gap-1.5">
          {canUseGeminiOnline ? (
            <>
              <Sparkles className="w-4 h-4 text-[#0D9488]" />
              <span>IA Gemini + Base locale</span>
            </>
          ) : (
            <>
              <Plane className="w-4 h-4 text-[#0B172A]" />
              <span>Professeur hors ligne actif</span>
            </>
          )}
        </div>
      </div>

      {/* Pedagogical Controls */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Cours de référence
            </label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm text-[#0B172A]"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.subject} — {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Niveau d’explication
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F4F7FA]">
              {(
                [
                  { id: 'debutant', label: 'Débutant' },
                  { id: 'intermediaire', label: 'Intermédiaire' },
                  { id: 'avance', label: 'Avancé' },
                ] as { id: ExplanationLevel; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setLevel(item.id)}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
                    level === item.id
                      ? 'bg-[#0B172A] text-white'
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={withMalagasy}
              onChange={(e) => setWithMalagasy(e.target.checked)}
              className="w-4 h-4 accent-[#0D9488]"
            />
            <span className="text-slate-700 font-medium">Explication complémentaire en Malagasy</span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={exerciseMode}
              onChange={(e) => {
                setExerciseMode(e.target.checked);
                if (!e.target.checked) setAllowDirectAnswer(false);
              }}
              className="w-4 h-4 accent-[#0D9488]"
            />
            <span className="text-slate-700 font-medium">
              Mode Exercice (indices avant la réponse finale)
            </span>
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          {quickActions.map((qa) => (
            <button
              key={qa.label}
              onClick={() => void sendPrompt(qa.prompt)}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#F4F7FA] hover:bg-slate-200 text-xs font-medium text-[#0B172A] transition-colors"
            >
              {qa.label}
            </button>
          ))}
        </div>
      </div>

      {/* Conversation Feed */}
      <div className="bg-white rounded-2xl border border-slate-200 flex flex-col">
        <div className="p-5 sm:p-6 space-y-5 max-h-[540px] overflow-y-auto">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'user' ? (
                <div className="max-w-xl rounded-2xl bg-[#0B172A] text-white px-4 py-3 text-sm leading-relaxed">
                  {msg.content}
                </div>
              ) : (
                <div className="w-full max-w-3xl rounded-2xl bg-[#F4F7FA] border border-slate-200 p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-[#0D9488]" />
                      <span className="font-semibold text-[#0B172A]">Mon Professeur</span>
                      {msg.sourceLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{msg.sourceLabel}</span>
                        </>
                      )}
                    </div>
                    <button
                      onClick={() =>
                        onSpeakText(
                          'Explication de Mon Professeur',
                          `${msg.content}. ${msg.simpleReformulation || ''}`
                        )
                      }
                      className="min-h-[32px] px-2.5 py-1 rounded-lg hover:bg-slate-200 text-[#0D9488] font-medium inline-flex items-center gap-1"
                    >
                      <Headphones className="w-3.5 h-3.5" />
                      <span>Écouter</span>
                    </button>
                  </div>

                  <p className="text-sm text-[#0B172A] whitespace-pre-line leading-relaxed">
                    {msg.content}
                  </p>

                  {msg.simpleReformulation && (
                    <div className="p-3.5 rounded-xl bg-white border border-slate-200">
                      <p className="text-xs font-semibold text-[#0D9488] mb-1">En français simple</p>
                      <p className="text-sm text-slate-700">{msg.simpleReformulation}</p>
                    </div>
                  )}

                  {msg.stepByStep && msg.stepByStep.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1.5">
                      <p className="text-xs font-semibold text-[#0B172A]">Décomposition étape par étape</p>
                      {msg.stepByStep.map((st, idx) => (
                        <p key={idx} className="text-sm text-slate-700">
                          {st}
                        </p>
                      ))}
                    </div>
                  )}

                  {msg.concreteExample && (
                    <div className="text-sm text-slate-700">
                      <span className="font-semibold text-[#0B172A]">Exemple : </span>
                      {msg.concreteExample}
                    </div>
                  )}

                  {msg.alternativeMethod && (
                    <div className="text-sm text-slate-700">
                      <span className="font-semibold text-[#0B172A]">Autre méthode : </span>
                      {msg.alternativeMethod}
                    </div>
                  )}

                  {msg.malagasyNote && (
                    <div className="p-3.5 rounded-xl bg-[#0B172A] text-white space-y-1">
                      <p className="text-xs font-semibold text-teal-300">
                        Fanazavana amin’ny teny malagasy
                      </p>
                      <p className="text-sm text-slate-200 leading-relaxed">{msg.malagasyNote}</p>
                    </div>
                  )}

                  {msg.comprehensionCheck && (
                    <div className="pt-1 flex items-center gap-2 text-xs font-medium text-[#0D9488]">
                      <HelpCircle className="w-4 h-4 shrink-0" />
                      <span>{msg.comprehensionCheck}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="text-xs text-slate-500 font-medium">
              Mon Professeur prépare une explication structurée...
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendPrompt();
          }}
          className="p-4 border-t border-slate-200 flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Pose une question, colle un calcul (ex: 20% de 50000) ou demande une explication..."
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
          />
          <div className="flex gap-2">
            {exerciseMode && (
              <button
                type="button"
                onClick={() => void sendPrompt(question || 'Donne-moi maintenant la correction détaillée.', true)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-[#0B172A] hover:bg-slate-100 whitespace-nowrap"
              >
                Demander la correction
              </button>
            )}
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0D9488] text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50 inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
              <span>Envoyer</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

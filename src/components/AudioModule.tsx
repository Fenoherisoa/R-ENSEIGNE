import React, { useEffect, useState } from 'react';
import {
  Headphones,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
} from 'lucide-react';
import type { AudioTrack, CourseDocument, CourseSummary, ExerciseItem } from '../types';
import { formatFormulaForSpeech, getFrenchVoices } from '../services/ttsService';

interface AudioModuleProps {
  courses: CourseDocument[];
  summaries: CourseSummary[];
  exercises: ExerciseItem[];
  currentTrack: AudioTrack | null;
  currentParagraphIndex: number;
  isSpeaking: boolean;
  isPaused: boolean;
  rate: number;
  voiceURI: string;
  onSelectTrack: (track: AudioTrack, startIdx?: number) => void;
  onPlayPause: () => void;
  onStop: () => void;
  onJumpParagraph: (index: number) => void;
  onChangeRate: (rate: number) => void;
  onChangeVoice: (uri: string) => void;
}

export const AudioModule: React.FC<AudioModuleProps> = ({
  courses,
  summaries,
  exercises,
  currentTrack,
  currentParagraphIndex,
  isSpeaking,
  isPaused,
  rate,
  voiceURI,
  onSelectTrack,
  onPlayPause,
  onStop,
  onJumpParagraph,
  onChangeRate,
  onChangeVoice,
}) => {
  const [category, setCategory] = useState<'cours' | 'resume' | 'correction'>('cours');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const refresh = () => setVoices(getFrenchVoices());
    refresh();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', refresh);
      return () => window.speechSynthesis.removeEventListener('voiceschanged', refresh);
    }
    return undefined;
  }, []);

  const buildTracks = (): AudioTrack[] => {
    if (category === 'cours') {
      return courses.map((c) => {
        const raw = c.sections.map((s) => (s.title ? `${s.title}. ${s.content}` : s.content));
        return {
          id: `trk-c-${c.id}`,
          title: c.title,
          subtitle: `${c.subject} · ${c.chapter}`,
          sourceType: 'cours',
          rawParagraphs: raw,
          paragraphs: raw.map(formatFormulaForSpeech),
        };
      });
    }
    if (category === 'resume') {
      return summaries.map((s) => {
        const raw = [
          `Résumé court : ${s.shortSummary}`,
          ...s.fullSummary.split('\n\n').filter(Boolean),
          `Points essentiels : ${s.keyTakeaways.join('. ')}`,
        ];
        return {
          id: `trk-s-${s.id}`,
          title: s.title,
          subtitle: `${s.subject} · Fiche de révision`,
          sourceType: 'resume',
          rawParagraphs: raw,
          paragraphs: raw.map(formatFormulaForSpeech),
        };
      });
    }
    return exercises.map((ex) => {
      const raw = [
        `Énoncé : ${ex.prompt}`,
        `Réponse attendue : ${ex.expectedAnswer}`,
        `Explication détaillée : ${ex.detailedExplanation}`,
        `Méthode alternative : ${ex.alternativeMethod}`,
      ];
      return {
        id: `trk-e-${ex.id}`,
        title: `Correction — ${ex.title}`,
        subtitle: `${ex.subject} · Correction vocale`,
        sourceType: 'correction',
        rawParagraphs: raw,
        paragraphs: raw.map(formatFormulaForSpeech),
      };
    });
  };

  const tracks = buildTracks();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0B172A]">Lire la leçon — Lecture Audio</h1>
        <p className="text-sm text-slate-600">
          Synthèse vocale française hors ligne avec reformulation orale automatique des formules mathématiques.
        </p>
      </div>

      {/* Category & Voice Controls */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-5 flex items-center gap-1.5 p-1 rounded-xl bg-[#F4F7FA]">
          {(
            [
              { id: 'cours', label: 'Cours' },
              { id: 'resume', label: 'Résumés' },
              { id: 'correction', label: 'Corrections' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setCategory(tab.id)}
              className={`flex-1 min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                category === tab.id ? 'bg-[#0B172A] text-white' : 'text-slate-700 hover:bg-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="lg:col-span-4">
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
            Voix française disponible (hors ligne)
          </label>
          <select
            value={voiceURI}
            onChange={(e) => onChangeVoice(e.target.value)}
            className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 bg-[#F4F7FA] text-xs"
          >
            <option value="">Voix française par défaut du système</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang}){v.localService ? ' · Offline' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1">
            <span>Vitesse de lecture</span>
            <span className="font-mono tabular-nums text-[#0D9488]">{rate.toFixed(2)}x</span>
          </div>
          <input
            type="range"
            min="0.7"
            max="1.75"
            step="0.05"
            value={rate}
            onChange={(e) => onChangeRate(Number(e.target.value))}
            className="w-full accent-[#0D9488]"
          />
        </div>
      </div>

      {/* Track List & Paragraph Player */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 space-y-2 max-h-[520px] overflow-y-auto pr-1">
          {tracks.map((trk) => {
            const active = currentTrack?.id === trk.id;
            return (
              <button
                key={trk.id}
                onClick={() => onSelectTrack(trk, 0)}
                className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                  active
                    ? 'bg-[#0B172A] text-white border-[#0B172A]'
                    : 'bg-white text-[#0B172A] border-slate-200 hover:border-slate-300'
                }`}
              >
                <p className={`text-xs ${active ? 'text-teal-300' : 'text-slate-500'}`}>
                  {trk.subtitle}
                </p>
                <p className="mt-1 text-sm font-semibold">{trk.title}</p>
              </button>
            );
          })}
        </aside>

        <main className="lg:col-span-8 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 space-y-6">
          {!currentTrack ? (
            <div className="py-12 text-center space-y-3">
              <Headphones className="w-10 h-10 text-[#0D9488] mx-auto" />
              <p className="text-base font-semibold text-[#0B172A]">
                Sélectionne un cours, un résumé ou une correction à gauche
              </p>
              <p className="text-sm text-slate-500">
                Les commandes resteront accessibles pendant que tu navigues dans R-ENSEIGNE.
              </p>
            </div>
          ) : (
            <>
              {/* Audio Player Controls */}
              <div className="p-5 rounded-2xl bg-[#0B172A] text-white space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-teal-300">{currentTrack.subtitle}</p>
                    <h2 className="text-lg font-bold mt-0.5">{currentTrack.title}</h2>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-slate-300">
                    Paragraphe {currentParagraphIndex + 1} / {currentTrack.paragraphs.length}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => onJumpParagraph(Math.max(0, currentParagraphIndex - 1))}
                    disabled={currentParagraphIndex === 0}
                    className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 inline-flex items-center justify-center"
                    aria-label="Paragraphe précédent"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>

                  <button
                    onClick={onPlayPause}
                    className="min-h-[44px] px-6 rounded-xl bg-[#14B8A6] text-[#0B172A] font-bold text-sm hover:bg-teal-300 inline-flex items-center gap-2"
                  >
                    {isSpeaking && !isPaused ? (
                      <>
                        <Pause className="w-4 h-4" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" />
                        <span>{isPaused ? 'Reprendre' : 'Lire la leçon'}</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() =>
                      onJumpParagraph(
                        Math.min(currentTrack.paragraphs.length - 1, currentParagraphIndex + 1)
                      )
                    }
                    disabled={currentParagraphIndex >= currentTrack.paragraphs.length - 1}
                    className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 inline-flex items-center justify-center"
                    aria-label="Paragraphe suivant"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>

                  <button
                    onClick={onStop}
                    className="min-h-[44px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>Arrêter</span>
                  </button>
                </div>
              </div>

              {/* Paragraph Navigation List */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-500">
                  Navigation par paragraphe (clique sur un bloc pour l’écouter)
                </p>
                {currentTrack.rawParagraphs.map((rawPara, idx) => {
                  const isCurrent = idx === currentParagraphIndex;
                  const spoken = currentTrack.paragraphs[idx];
                  return (
                    <button
                      key={idx}
                      onClick={() => onJumpParagraph(idx)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors ${
                        isCurrent
                          ? 'bg-teal-50 border-[#0D9488]'
                          : 'bg-[#F4F7FA] border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold text-[#0B172A]">Paragraphe {idx + 1}</span>
                        {isCurrent && (
                          <span className="inline-flex items-center gap-1 text-[#0D9488] font-semibold">
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>En lecture</span>
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#0B172A] leading-relaxed">{rawPara}</p>
                      {spoken !== rawPara && (
                        <p className="mt-1.5 text-xs text-slate-500">
                          Reformulation orale : {spoken}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

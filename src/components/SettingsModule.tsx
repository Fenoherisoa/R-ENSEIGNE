import React, { useState } from 'react';
import { Download, HardDrive, Plane, Upload } from 'lucide-react';
import type { AppSettings, ExplanationLevel } from '../types';
import { exportFullBackup, restoreFullBackup } from '../services/db';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface SettingsModuleProps {
  settings: AppSettings;
  courseCount: number;
  exerciseCount: number;
  onUpdateSettings: (next: AppSettings) => void;
  onRestoreComplete: () => Promise<void>;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  settings,
  courseCount,
  exerciseCount,
  onUpdateSettings,
  onRestoreComplete,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleExportBackup = async () => {
    setError('');
    const json = await exportFullBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `r-enseigne-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage('Sauvegarde complète exportée avec succès.');
  };

  const handleRestoreFile = async (file: File) => {
    setError('');
    setMessage('');
    try {
      const txt = await file.text();
      await restoreFullBackup(txt);
      await onRestoreComplete();
      setMessage('Données restaurées avec succès depuis la sauvegarde.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec de restauration.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0B172A]">Paramètres & Sauvegarde</h1>
        <p className="text-sm text-slate-600">
          Mode avion, préférences pédagogiques, sauvegarde locale et installation sur appareil mobile.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Offline & Pedagogy */}
        <section className="bg-white rounded-2xl p-6 border border-slate-200 space-y-5">
          <h2 className="text-lg font-bold text-[#0B172A]">Mode hors ligne & Professeur</h2>

          <label className="flex items-start justify-between gap-4 p-4 rounded-xl bg-[#F4F7FA] border border-slate-200 cursor-pointer">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0B172A]">
                <Plane className="w-4 h-4 text-[#0D9488]" />
                <span>Simuler le Mode Avion (100% hors ligne)</span>
              </div>
              <p className="text-xs text-slate-600">
                Désactive tout appel réseau optionnel et force uniquement le moteur pédagogique local.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.airplaneMode}
              onChange={(e) => onUpdateSettings({ ...settings, airplaneMode: e.target.checked })}
              className="w-5 h-5 accent-[#0D9488] mt-0.5"
            />
          </label>

          <label className="flex items-start justify-between gap-4 p-4 rounded-xl bg-[#F4F7FA] border border-slate-200 cursor-pointer">
            <div className="space-y-1">
              <span className="text-sm font-semibold text-[#0B172A]">
                Assistance Gemini optionnelle (quand connecté)
              </span>
              <p className="text-xs text-slate-600">
                Enrichit les réponses et l’OCR lorsqu’Internet est disponible ; bascule hors ligne automatiquement sinon.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.useGeminiWhenOnline}
              onChange={(e) =>
                onUpdateSettings({ ...settings, useGeminiWhenOnline: e.target.checked })
              }
              className="w-5 h-5 accent-[#0D9488] mt-0.5"
            />
          </label>

          <label className="flex items-center justify-between gap-4 text-sm">
            <span className="font-medium text-[#0B172A]">
              Inclure par défaut l’explication complémentaire en Malagasy
            </span>
            <input
              type="checkbox"
              checked={settings.includeMalagasy}
              onChange={(e) => onUpdateSettings({ ...settings, includeMalagasy: e.target.checked })}
              className="w-4 h-4 accent-[#0D9488]"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Niveau d’explication par défaut
              </label>
              <select
                value={settings.preferredLevel}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    preferredLevel: e.target.value as ExplanationLevel,
                  })
                }
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm"
              >
                <option value="debutant">Débutant</option>
                <option value="intermediaire">Intermédiaire</option>
                <option value="avance">Avancé (Concours)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Objectif quotidien (minutes)
              </label>
              <input
                type="number"
                min={30}
                max={360}
                step={15}
                value={settings.dailyTargetMinutes}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    dailyTargetMinutes: Number(e.target.value) || 90,
                  })
                }
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-200 bg-[#F4F7FA] font-mono text-sm tabular-nums"
              />
            </div>
          </div>
        </section>

        {/* Backup, Restore & Mobile Installation */}
        <section className="bg-white rounded-2xl p-6 border border-slate-200 space-y-5">
          <h2 className="text-lg font-bold text-[#0B172A]">Stockage local, Sauvegarde & Mobile</h2>

          <div className="p-4 rounded-xl bg-[#F4F7FA] border border-slate-200 flex items-center gap-3">
            <HardDrive className="w-5 h-5 text-[#0D9488] shrink-0" />
            <div className="text-sm">
              <p className="font-semibold text-[#0B172A]">Base IndexedDB persistante active</p>
              <p className="text-xs text-slate-600 tabular-nums">
                {courseCount} cours · {exerciseCount} exercices conservés après fermeture, sans compte ni publicité.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => void handleExportBackup()}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0B172A] text-white text-sm font-semibold hover:bg-[#142542] inline-flex items-center gap-2"
            >
              <Download className="w-4 h-4 text-teal-400" />
              <span>Exporter sauvegarde (.json)</span>
            </button>

            <label className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F4F7FA] text-[#0B172A] text-sm font-semibold hover:bg-slate-200 inline-flex items-center gap-2 cursor-pointer border border-slate-200">
              <Upload className="w-4 h-4 text-[#0D9488]" />
              <span>Restaurer une sauvegarde</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleRestoreFile(f);
                  e.currentTarget.value = '';
                }}
                className="hidden"
              />
            </label>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 space-y-2">
            <p className="text-sm font-semibold text-[#0B172A]">Installation sur Android (PWA Offline)</p>
            {isInstalled ? (
              <p className="text-xs text-[#0D9488] font-medium">
                Application déjà installée en mode autonome sur cet appareil.
              </p>
            ) : isInstallable ? (
              <button
                onClick={() => void install()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0D9488] text-white text-sm font-semibold hover:bg-teal-700"
              >
                Installer R-ENSEIGNE sur l’écran d’accueil
              </button>
            ) : isIOS ? (
              <p className="text-xs text-slate-600">
                Sur iPhone/iPad Safari : appuie sur Partager puis « Sur l’écran d’accueil ».
              </p>
            ) : (
              <p className="text-xs text-slate-600">
                Ouvre cette application dans Chrome sur Android et choisis « Installer l’application » dans le menu pour l’utiliser en icône native hors ligne.
              </p>
            )}
          </div>

          {message && <p className="text-xs font-semibold text-[#0D9488]">{message}</p>}
          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
        </section>
      </div>
    </div>
  );
};

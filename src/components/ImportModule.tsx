import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  FileUp,
  Image as ImageIcon,
  ShieldCheck,
} from 'lucide-react';
import type { CourseDocument, CourseSummary, ExerciseItem, SpacedRepetitionCard, SubjectName } from '../types';
import {
  extractTextFromPDF,
  extractTextWithOCR,
  parseRawTextToCourse,
} from '../services/courseImporter';

interface ImportModuleProps {
  canUseGeminiOnline: boolean;
  onImportSuccess: (payload: {
    course: CourseDocument;
    extractedExercises: ExerciseItem[];
    summary: CourseSummary;
    srsCard: SpacedRepetitionCard;
  }) => void;
  onOpenImportedCourse: (courseId: string) => void;
}

const SUBJECT_OPTIONS: SubjectName[] = [
  'Mathématiques',
  'Français',
  'Droit et institutions',
  'Économie',
  'Histoire',
  'Géographie',
  'Culture générale',
  'Logique',
  'Autres',
];

export const ImportModule: React.FC<ImportModuleProps> = ({
  canUseGeminiOnline,
  onImportSuccess,
  onOpenImportedCourse,
}) => {
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [warnings, setWarnings] = useState<string[]>([]);
  const [processing, setProcessing] = useState(false);

  const [manualTitle, setManualTitle] = useState('');
  const [manualSubject, setManualSubject] = useState<string>('auto');
  const [manualSourceType, setManualSourceType] = useState<'cav_import' | 'local_file'>('cav_import');
  const [manualText, setManualText] = useState('');
  const [lastImportedId, setLastImportedId] = useState<string | null>(null);

  const processFile = async (file: File) => {
    setErrorMsg('');
    setWarnings([]);
    setLastImportedId(null);

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (/^(mp4|mkv|avi|mov|webm)$/.test(ext) || file.type.startsWith('video/')) {
      setErrorMsg(
        'Les vidéos sont exclues de R-ENSEIGNE. Importe uniquement des supports écrits (PDF, images scannées, texte) ou utilise la lecture audio intégrée.'
      );
      return;
    }

    setProcessing(true);
    try {
      let extractedText = '';
      let sourceLabel = `Fichier local : ${file.name}`;

      if (ext === 'pdf' || file.type === 'application/pdf') {
        setStatusMsg(`Extraction du PDF « ${file.name} » en cours...`);
        const pdfRes = await extractTextFromPDF(file);
        extractedText = pdfRes.text;
        sourceLabel = `PDF (${pdfRes.pageCount} p.) : ${file.name}`;
        if (pdfRes.needsOcrHint) {
          setWarnings([
            'Ce PDF semble être un document scanné sans couche texte. Si le texte extrait est incomplet, importe les pages en image (PNG/JPG) pour déclencher l’OCR.',
          ]);
        }
      } else if (file.type.startsWith('image/') || /^(png|jpg|jpeg|webp)$/.test(ext)) {
        setStatusMsg(`Reconnaissance optique de caractères (OCR) sur « ${file.name} »...`);
        const ocrRes = await extractTextWithOCR(file, canUseGeminiOnline);
        extractedText = ocrRes.text;
        sourceLabel = `Document scanné (${ocrRes.method === 'gemini_ocr' ? 'OCR Gemini' : 'OCR local'}) : ${file.name}`;
      } else {
        setStatusMsg(`Lecture du fichier texte « ${file.name} »...`);
        extractedText = await file.text();
      }

      if (!extractedText || extractedText.trim().length < 10) {
        throw new Error(
          'Impossible d’extraire suffisamment de texte exploitable depuis ce fichier. Essaie un PDF textuel, un fichier .txt ou une image nette.'
        );
      }

      const parsed = parseRawTextToCourse({
        rawText: extractedText,
        title: manualTitle.trim() || file.name.replace(/\.[^.]+$/, ''),
        sourceType: manualSourceType,
        sourceLabel,
        subjectOverride: manualSubject === 'auto' ? undefined : (manualSubject as SubjectName),
      });

      onImportSuccess(parsed);
      setWarnings((prev) => [...prev, ...parsed.warnings]);
      setStatusMsg(
        `Cours « ${parsed.course.title} » importé (${parsed.course.sections.length} blocs, ${parsed.extractedExercises.length} exercices extraits, ${parsed.course.officialAnswerKeys.length} corrigés conservés).`
      );
      setLastImportedId(parsed.course.id);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Erreur lors de l’importation du document.'
      );
      setStatusMsg('');
    } finally {
      setProcessing(false);
    }
  };

  const handleTextImport = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setWarnings([]);
    setLastImportedId(null);

    if (manualText.trim().length < 20) {
      setErrorMsg('Colle au moins un paragraphe ou un exercice complet (minimum 20 caractères).');
      return;
    }

    try {
      const parsed = parseRawTextToCourse({
        rawText: manualText,
        title: manualTitle.trim() || undefined,
        sourceType: manualSourceType,
        sourceLabel:
          manualSourceType === 'cav_import'
            ? 'Support CAV (https://cav.mg/) importé par l’utilisateur'
            : 'Texte saisi / collé localement',
        subjectOverride: manualSubject === 'auto' ? undefined : (manualSubject as SubjectName),
      });

      onImportSuccess(parsed);
      setWarnings(parsed.warnings);
      setStatusMsg(
        `Support « ${parsed.course.title} » structuré et sauvegardé hors ligne (${parsed.course.subject}, ${parsed.extractedExercises.length} exercices).`
      );
      setLastImportedId(parsed.course.id);
      setManualText('');
      setManualTitle('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur d’analyse du texte.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0B172A]">Importation des cours</h1>
        <p className="text-sm text-slate-600">
          Accède légalement à tes documents sur CAV, importe tes PDF, images scannées (OCR) ou fichiers texte, et organise-les automatiquement hors ligne.
        </p>
      </div>

      {/* CAV Legal Access Card */}
      <section className="bg-[#0B172A] text-white rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-300">
              <ShieldCheck className="w-4 h-4" />
              <span>Accès légal et respectueux à la plateforme CAV</span>
            </div>
            <h2 className="text-lg font-bold">Portail pédagogique https://cav.mg/</h2>
            <p className="text-sm text-slate-300 max-w-2xl">
              Connecte-toi avec tes propres identifiants sur le site officiel CAV dans le navigateur,
              télécharge les supports écrits auxquels tu as légalement accès (PDF, polycopiés, fiches),
              puis importe-les ci-dessous pour les exploiter hors ligne. R-ENSEIGNE ne contourne
              aucun accès ni protection et exclut les vidéos.
            </p>
          </div>

          <a
            href="https://cav.mg/"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14B8A6] text-[#0B172A] text-sm font-bold hover:bg-teal-300 inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start md:self-center"
          >
            <span>Ouvrir cav.mg</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* File Drop & Structured Importer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* File Upload (PDF / Image OCR / Text) */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <h2 className="text-lg font-bold text-[#0B172A]">Importer un fichier (PDF, Image, Texte)</h2>
          <p className="text-xs text-slate-500">
            Extraction PDF native hors ligne + reconnaissance OCR pour les scans + classement automatique par matière et chapitre.
          </p>

          <label className="block border-2 border-dashed border-slate-300 hover:border-[#0D9488] rounded-2xl p-8 text-center cursor-pointer bg-[#F4F7FA] transition-colors">
            <input
              type="file"
              accept=".pdf,.txt,.md,.csv,.png,.jpg,.jpeg,.webp,application/pdf,text/plain,image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void processFile(f);
                e.currentTarget.value = '';
              }}
              className="hidden"
            />
            <FileUp className="w-8 h-8 text-[#0D9488] mx-auto mb-3" />
            <p className="text-sm font-semibold text-[#0B172A]">
              {processing ? 'Traitement en cours...' : 'Choisir un PDF, une image scannée ou un texte'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Formats acceptés : .pdf, .png, .jpg, .webp, .txt, .md
            </p>
          </label>

          <div className="grid grid-cols-2 gap-3 text-xs text-slate-600 pt-1">
            <div className="p-3 rounded-xl bg-[#F4F7FA] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#0D9488] shrink-0" />
              <span>Extraction PDF hors ligne</span>
            </div>
            <div className="p-3 rounded-xl bg-[#F4F7FA] flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#0D9488] shrink-0" />
              <span>OCR documents scannés</span>
            </div>
          </div>
        </div>

        {/* Paste / Structured Text Import */}
        <form
          onSubmit={handleTextImport}
          className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 space-y-4"
        >
          <h2 className="text-lg font-bold text-[#0B172A]">Importer par texte structuré ou extrait CAV</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Titre du document (optionnel)
              </label>
              <input
                type="text"
                value={manualTitle}
                onChange={(e) => setManualTitle(e.target.value)}
                placeholder="Ex : Droit administratif — Actes unilatéraux"
                className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Matière</label>
              <select
                value={manualSubject}
                onChange={(e) => setManualSubject(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm"
              >
                <option value="auto">Détection automatique</option>
                {SUBJECT_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-700">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                checked={manualSourceType === 'cav_import'}
                onChange={() => setManualSourceType('cav_import')}
                className="accent-[#0D9488]"
              />
              <span>Document CAV (cav.mg)</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                checked={manualSourceType === 'local_file'}
                onChange={() => setManualSourceType('local_file')}
                className="accent-[#0D9488]"
              />
              <span>Document personnel</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Contenu du cours (titres, chapitres, tableaux |, formules =, Exercice :, Corrigé :)
            </label>
            <textarea
              rows={7}
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder={`Chapitre 1 : Les principes du budget\nLa règle de l'annualité budgétaire...\nExercice 1 : Quel principe interdit la contraction des recettes et des dépenses ?\nCorrigé : Le principe d'universalité.`}
              className="w-full p-3.5 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm font-sans"
            />
          </div>

          <button
            type="submit"
            disabled={processing}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0D9488] text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50"
          >
            Analyser, classer et enregistrer hors ligne
          </button>
        </form>
      </div>

      {/* Feedback & Errors */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {statusMsg && (
        <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 text-sm text-teal-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" />
            <span>{statusMsg}</span>
          </div>
          {lastImportedId && (
            <button
              onClick={() => onOpenImportedCourse(lastImportedId)}
              className="min-h-[38px] px-4 py-1.5 rounded-lg bg-[#0B172A] text-white text-xs font-semibold hover:bg-[#142542] shrink-0"
            >
              Ouvrir ce cours
            </button>
          )}
        </div>
      )}

      {warnings.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
          {warnings.map((w, i) => (
            <p key={i}>{w}</p>
          ))}
        </div>
      )}
    </div>
  );
};

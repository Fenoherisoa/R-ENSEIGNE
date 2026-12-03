import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  FolderKanban,
  GitCompare,
  Globe,
  KeyRound,
  Layers,
  Plus,
  RefreshCw,
  SearchCheck,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type {
  ConnectedPlatform,
  CourseDocument,
  CourseSummary,
  DiscoveredResource,
  ExerciseItem,
  GapAnalysisReport,
  NavId,
  OriginalFileRecord,
  PlatformCategory,
  SourceComparisonResult,
  SpacedRepetitionCard,
  SubjectName,
} from '../types';
import {
  extractTextFromPDF,
  extractTextWithOCR,
  parseRawTextToCourse,
} from '../services/courseImporter';
import {
  compareSourcesForSubject,
  identifyCurriculumGaps,
  runPedagogicalScanner,
} from '../services/connectEngine';

interface ConnectModuleProps {
  platforms: ConnectedPlatform[];
  courses: CourseDocument[];
  exercises: ExerciseItem[];
  originalFiles: OriginalFileRecord[];
  isEffectivelyOnline: boolean;
  canUseGeminiOnline: boolean;
  onSavePlatform: (platform: ConnectedPlatform) => void;
  onSaveAllPlatforms: (platforms: ConnectedPlatform[]) => void;
  onDeletePlatform: (platformId: string) => void;
  onImportResourceSuccess: (payload: {
    course: CourseDocument;
    extractedExercises: ExerciseItem[];
    summary: CourseSummary;
    srsCard: SpacedRepetitionCard;
    originalFile?: OriginalFileRecord;
    platformId: string;
    resourceId: string;
  }) => void;
  onOrganizeLibrary: () => void;
  onPrepareJ10FromConnect: () => void;
  onNavigate: (view: NavId, refId?: string) => void;
}

const CATEGORY_LABELS: Record<PlatformCategory, string> = {
  concours: 'Préparation concours',
  formation: 'Plateforme de formation',
  bibliotheque: 'Bibliothèque pédagogique',
  espace_etudiant: 'Espace étudiant privé',
  portail_cours: 'Portail cours & exercices',
};

function base64ToFile(base64: string, fileName: string, mimeType: string): File {
  const byteChars = atob(base64);
  const bytes = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    bytes[i] = byteChars.charCodeAt(i);
  }
  return new File([bytes], fileName, { type: mimeType });
}

export const ConnectModule: React.FC<ConnectModuleProps> = ({
  platforms,
  courses,
  exercises,
  originalFiles,
  isEffectivelyOnline,
  canUseGeminiOnline,
  onSavePlatform,
  onSaveAllPlatforms,
  onDeletePlatform,
  onImportResourceSuccess,
  onOrganizeLibrary,
  onPrepareJ10FromConnect,
  onNavigate,
}) => {
  // Ephemeral in-memory session tokens only (NEVER persisted in plaintext, NEVER sent to AI)
  const [ephemeralSessionTokens, setEphemeralSessionTokens] = useState<Record<string, string>>({});
  const [editingSessionForId, setEditingSessionForId] = useState<string | null>(null);
  const [sessionTokenDraft, setSessionTokenDraft] = useState('');

  // Add platform form
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newLoginUrl, setNewLoginUrl] = useState('');
  const [newCategory, setNewCategory] = useState<PlatformCategory>('concours');

  // Selection & status
  const [selectedResourceIds, setSelectedResourceIds] = useState<Record<string, boolean>>({});
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [manualFallbackResource, setManualFallbackResource] = useState<DiscoveredResource | null>(null);
  const [manualPastedText, setManualPastedText] = useState('');

  // Gap & Comparison state
  const [gapReport, setGapReport] = useState<GapAnalysisReport | null>(null);
  const [compareSubject, setCompareSubject] = useState<SubjectName>('Droit et institutions');
  const [comparisonResult, setComparisonResult] = useState<SourceComparisonResult | null>(null);

  // Dashboard Metrics (exact 8 counters)
  const metrics = useMemo(() => {
    const allRes = platforms.flatMap((p) => p.resources);
    const accessiblePlatforms = platforms.filter((p) => p.accessible).length;
    const subjectsSet = new Set<string>();
    platforms.forEach((p) => p.detectedSubjects.forEach((s) => subjectsSet.add(s)));
    courses.forEach((c) => subjectsSet.add(c.subject));

    const identifiedCourses = allRes.filter(
      (r) => r.kind === 'cours' || r.kind === 'pdf' || r.kind === 'fiche'
    ).length;
    const identifiedExercises =
      allRes.filter((r) => r.kind === 'exercice' || r.hasExercise).length + exercises.length;
    const availableCorriges =
      allRes.filter((r) => r.kind === 'corrige' || r.hasOfficialAnswerKey).length +
      courses.reduce((acc, c) => acc + c.officialAnswerKeys.length, 0);
    const downloadedDocs = originalFiles.length + allRes.filter((r) => r.imported).length;
    const remainingToImport = allRes.filter((r) => !r.imported).length;

    return {
      addedPlatforms: platforms.length,
      accessiblePlatforms,
      detectedSubjects: subjectsSet.size,
      identifiedCourses,
      downloadedDocs,
      identifiedExercises,
      availableCorriges,
      remainingToImport,
    };
  }, [platforms, courses, exercises, originalFiles]);

  const handleAddPlatform = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    const rawUrl = newUrl.trim();
    if (!rawUrl) {
      setErrorMessage('Saisis l’URL complète de la plateforme (ex : https://cav.mg/).');
      return;
    }

    let normalizedUrl = rawUrl;
    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    try {
      const parsed = new URL(normalizedUrl);
      const platform: ConnectedPlatform = {
        id: `plat-${Date.now()}`,
        name: newName.trim() || parsed.hostname,
        baseUrl: parsed.toString(),
        loginUrl: newLoginUrl.trim() || parsed.toString(),
        category: newCategory,
        sessionStatus: 'public_accessible',
        accessible: false,
        addedAt: Date.now(),
        categoriesScanned: [],
        detectedSubjects: [],
        resources: [],
      };
      onSavePlatform(platform);
      setNewName('');
      setNewUrl('');
      setNewLoginUrl('');
      setStatusMessage(`Plateforme « ${platform.name} » ajoutée. Connecte-toi si nécessaire puis clique sur ANALYSER MAINTENANT.`);
    } catch {
      setErrorMessage('URL invalide. Vérifie le format (ex : https://exemple.mg/).');
    }
  };

  const quickAddPreset = (name: string, baseUrl: string, category: PlatformCategory) => {
    if (platforms.some((p) => p.baseUrl === baseUrl)) {
      setStatusMessage(`La plateforme « ${name} » est déjà enregistrée dans ta liste.`);
      return;
    }
    const platform: ConnectedPlatform = {
      id: `plat-${Date.now()}`,
      name,
      baseUrl,
      loginUrl: baseUrl,
      category,
      sessionStatus: 'connected_browser',
      accessible: false,
      addedAt: Date.now(),
      categoriesScanned: [],
      detectedSubjects: [],
      resources: [],
    };
    onSavePlatform(platform);
    setStatusMessage(`Plateforme « ${name} » ajoutée. Ouvre ta session puis lance l’analyse.`);
  };

  // 1. ANALYSER MAINTENANT
  const handleAnalyzeNow = async (targetPlatformId?: string) => {
    setErrorMessage('');
    setStatusMessage('');
    if (!isEffectivelyOnline) {
      setErrorMessage(
        'L’analyse des plateformes nécessite une connexion Internet (désactive le Mode Avion). Tes cours déjà téléchargés restent utilisables hors ligne.'
      );
      return;
    }
    const targets = targetPlatformId
      ? platforms.filter((p) => p.id === targetPlatformId)
      : platforms;

    if (targets.length === 0) {
      setErrorMessage('Ajoute d’abord au moins une plateforme pédagogique ci-dessous.');
      return;
    }

    setBusyAction('analyze');
    try {
      const updatedMap = new Map<string, ConnectedPlatform>();
      platforms.forEach((p) => updatedMap.set(p.id, p));

      for (const plat of targets) {
        const res = await fetch('/api/connect/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            baseUrl: plat.baseUrl,
            sessionHeader: ephemeralSessionTokens[plat.id],
          }),
        });
        const data = (await res.json()) as {
          accessible: boolean;
          authRequired: boolean;
          categoriesScanned: string[];
          resources: {
            title: string;
            url: string;
            kind: DiscoveredResource['kind'];
            categoryLabel: string;
            snippet: string;
            downloadable: boolean;
          }[];
          message: string;
        };

        const mappedResources: DiscoveredResource[] = (data.resources || []).map((r, idx) => ({
          id: `res-${plat.id}-${idx}-${r.url.length}`,
          platformId: plat.id,
          platformName: plat.name,
          title: r.title,
          url: r.url,
          kind: r.kind,
          subject: 'Autres',
          chapter: r.categoryLabel || 'Catégorie générale',
          priority: 2,
          priorityReason: 'En attente de scan pédagogique',
          hasExercise: r.kind === 'exercice',
          hasOfficialAnswerKey: r.kind === 'corrige',
          downloadable: r.downloadable && !data.authRequired,
          requiresManualBrowser: data.authRequired,
          imported: courses.some((c) => c.sourceUrl === r.url),
          snippet: r.snippet,
        }));

        const nextPlat: ConnectedPlatform = {
          ...plat,
          accessible: data.accessible,
          sessionStatus: data.authRequired
            ? 'auth_required'
            : ephemeralSessionTokens[plat.id]
              ? 'token_memory'
              : data.accessible
                ? 'public_accessible'
                : 'error',
          lastAnalyzedAt: Date.now(),
          categoriesScanned: data.categoriesScanned || [],
          resources: mappedResources,
          lastMessage: data.message,
        };
        updatedMap.set(plat.id, nextPlat);
      }

      // Immediately classify & detect similarities without deleting
      const scanned = runPedagogicalScanner(Array.from(updatedMap.values()), courses);
      onSaveAllPlatforms(scanned);

      // Pre-select P1 & P2 resources that are not yet imported for user review
      const preselect: Record<string, boolean> = { ...selectedResourceIds };
      scanned.forEach((p) =>
        p.resources.forEach((r) => {
          if (!r.imported && r.priority <= 2) {
            preselect[r.id] = true;
          }
        })
      );
      setSelectedResourceIds(preselect);

      const totalFound = scanned.reduce((acc, p) => acc + p.resources.length, 0);
      setStatusMessage(
        `Analyse terminée sur ${targets.length} plateforme(s) : ${totalFound} ressource(s) repérée(s). Vérifie la sélection avant l’importation.`
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erreur lors de l’analyse.');
    } finally {
      setBusyAction(null);
    }
  };

  // 2. SCANNER LES COURS
  const handleScanCourses = () => {
    setErrorMessage('');
    const scanned = runPedagogicalScanner(platforms, courses);
    onSaveAllPlatforms(scanned);
    const p1Count = scanned.reduce(
      (acc, p) => acc + p.resources.filter((r) => r.priority === 1).length,
      0
    );
    const simCount = scanned.reduce(
      (acc, p) => acc + p.resources.filter((r) => Boolean(r.similarToTitle)).length,
      0
    );
    setStatusMessage(
      `Scan pédagogique terminé : ${p1Count} ressource(s) Priorité 1 identifiée(s) et ${simCount} similarité(s) signalée(s) (aucun cours supprimé).`
    );
  };

  // 3. TÉLÉCHARGER LES RESSOURCES AUTORISÉES (contrôlé par sélection utilisateur)
  const handleDownloadSelectedResources = async () => {
    setErrorMessage('');
    setStatusMessage('');
    if (!isEffectivelyOnline) {
      setErrorMessage('Connexion Internet requise pour télécharger de nouvelles ressources.');
      return;
    }

    const toDownload = platforms
      .flatMap((p) => p.resources)
      .filter((r) => selectedResourceIds[r.id] && !r.imported);

    if (toDownload.length === 0) {
      setErrorMessage('Coche au moins une ressource non importée à télécharger.');
      return;
    }

    setBusyAction('download');
    let importedCount = 0;
    let blockedCount = 0;

    try {
      for (const resItem of toDownload) {
        try {
          const response = await fetch('/api/connect/fetch-resource', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              resourceUrl: resItem.url,
              sessionHeader: ephemeralSessionTokens[resItem.platformId],
            }),
          });
          const data = (await response.json()) as {
            blocked: boolean;
            reason?: string;
            kind?: 'pdf' | 'image' | 'text';
            mimeType?: string;
            sizeBytes?: number;
            base64?: string;
            text?: string;
            finalUrl?: string;
          };

          if (data.blocked) {
            blockedCount++;
            setManualFallbackResource(resItem);
            continue;
          }

          let extractedText = data.text || '';
          if (data.kind === 'pdf' && data.base64) {
            const pdfFile = base64ToFile(data.base64, `${resItem.title.slice(0, 40)}.pdf`, 'application/pdf');
            const pdfRes = await extractTextFromPDF(pdfFile);
            extractedText = pdfRes.text;
          } else if (data.kind === 'image' && data.base64 && data.mimeType) {
            const imgFile = base64ToFile(data.base64, `${resItem.title.slice(0, 40)}.png`, data.mimeType);
            const ocrRes = await extractTextWithOCR(imgFile, canUseGeminiOnline);
            extractedText = ocrRes.text;
          }

          if (!extractedText || extractedText.trim().length < 25) {
            blockedCount++;
            setManualFallbackResource(resItem);
            continue;
          }

          const parsed = parseRawTextToCourse({
            rawText: extractedText,
            title: resItem.title,
            sourceType: resItem.url.includes('cav.mg') ? 'cav_import' : 'local_file',
            sourceLabel: `${resItem.platformName} (${new URL(resItem.url).hostname})`,
            subjectOverride: resItem.subject !== 'Autres' ? resItem.subject : undefined,
          });

          const enrichedCourse: CourseDocument = {
            ...parsed.course,
            sourcePlatformId: resItem.platformId,
            sourceUrl: resItem.url,
            priority: resItem.priority,
            similarToTitle: resItem.similarToTitle,
          };

          const originalFile: OriginalFileRecord = {
            id: `orig-${Date.now()}-${resItem.id}`,
            courseId: enrichedCourse.id,
            fileName: `${resItem.title.slice(0, 48).replace(/[^a-zA-Z0-9_-]+/g, '_')}.${data.kind === 'pdf' ? 'pdf' : 'txt'}`,
            mimeType: data.mimeType || 'text/plain',
            sizeBytes: data.sizeBytes || extractedText.length,
            sourcePlatformId: resItem.platformId,
            sourcePlatformName: resItem.platformName,
            sourceUrl: resItem.url,
            downloadedAt: Date.now(),
            rawContentBase64: data.base64 && data.base64.length < 2_500_000 ? data.base64 : undefined,
          };

          onImportResourceSuccess({
            course: enrichedCourse,
            extractedExercises: parsed.extractedExercises,
            summary: parsed.summary,
            srsCard: parsed.srsCard,
            originalFile,
            platformId: resItem.platformId,
            resourceId: resItem.id,
          });
          importedCount++;
        } catch {
          blockedCount++;
        }
      }

      setStatusMessage(
        `${importedCount} ressource(s) importée(s) avec succès hors ligne.` +
          (blockedCount > 0
            ? ` ${blockedCount} ressource(s) protégée(s) nécessitent un téléchargement manuel depuis ton navigateur.`
            : '')
      );
    } finally {
      setBusyAction(null);
    }
  };

  // Manual authorized browser import fallback for a protected resource
  const handleManualFallbackImport = () => {
    if (!manualFallbackResource || manualPastedText.trim().length < 20) {
      setErrorMessage('Colle le contenu autorisé récupéré depuis ta session navigateur (min 20 caractères).');
      return;
    }
    const parsed = parseRawTextToCourse({
      rawText: manualPastedText,
      title: manualFallbackResource.title,
      sourceType: manualFallbackResource.url.includes('cav.mg') ? 'cav_import' : 'local_file',
      sourceLabel: `${manualFallbackResource.platformName} (import navigateur autorisé)`,
      subjectOverride:
        manualFallbackResource.subject !== 'Autres' ? manualFallbackResource.subject : undefined,
    });

    const enrichedCourse: CourseDocument = {
      ...parsed.course,
      sourcePlatformId: manualFallbackResource.platformId,
      sourceUrl: manualFallbackResource.url,
      priority: manualFallbackResource.priority,
      similarToTitle: manualFallbackResource.similarToTitle,
    };

    onImportResourceSuccess({
      course: enrichedCourse,
      extractedExercises: parsed.extractedExercises,
      summary: parsed.summary,
      srsCard: parsed.srsCard,
      platformId: manualFallbackResource.platformId,
      resourceId: manualFallbackResource.id,
    });

    setManualPastedText('');
    setManualFallbackResource(null);
    setStatusMessage(`Ressource « ${enrichedCourse.title} » importée et sauvegardée hors ligne.`);
  };

  // 4. IDENTIFIER LES LACUNES
  const handleIdentifyGaps = () => {
    const report = identifyCurriculumGaps(courses, exercises, platforms);
    setGapReport(report);
    setStatusMessage('Diagnostic des lacunes et chapitres manquants mis à jour.');
  };

  // 7. COMPARER LES SOURCES
  const handleRunComparison = async () => {
    setErrorMessage('');
    setBusyAction('compare');
    try {
      const res = await compareSourcesForSubject(compareSubject, courses, canUseGeminiOnline);
      if (!res) {
        setComparisonResult(null);
        setErrorMessage(
          `Il faut au moins 2 cours enregistrés en « ${compareSubject} » (provenant de sources différentes ou complémentaires) pour lancer une comparaison.`
        );
      } else {
        setComparisonResult(res);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const allDiscoveredResources = platforms.flatMap((p) => p.resources);
  const subjectsWithMultiSources = useMemo(() => {
    const counts = new Map<SubjectName, number>();
    courses.forEach((c) => counts.set(c.subject, (counts.get(c.subject) || 0) + 1));
    return Array.from(counts.entries()).map(([subj, count]) => ({ subj, count }));
  }, [courses]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0B172A]">R-ENSEIGNE CONNECT</h1>
          <p className="text-sm text-slate-600">
            Connecteur multi-plateformes : analyse de portails autorisés, sélection prioritaire P1/P2/P3, comparaison des sources et stockage hors ligne.
          </p>
        </div>
        <div className="text-xs font-medium text-slate-600 inline-flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0D9488]" />
          <span>Aucun mot de passe enregistré ni transmis à l’IA</span>
        </div>
      </div>

      {/* 6. TABLEAU DE BORD CONNECT (8 exact counters) */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-slate-200">
          <p className="text-xs text-slate-500">Plateformes ajoutées</p>
          <p className="mt-1.5 text-2xl font-bold text-[#0B172A] tabular-nums">{metrics.addedPlatforms}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200">
          <p className="text-xs text-slate-500">Plateformes accessibles</p>
          <p className="mt-1.5 text-2xl font-bold text-[#0D9488] tabular-nums">{metrics.accessiblePlatforms}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200">
          <p className="text-xs text-slate-500">Matières détectées</p>
          <p className="mt-1.5 text-2xl font-bold text-[#0B172A] tabular-nums">{metrics.detectedSubjects}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200">
          <p className="text-xs text-slate-500">Cours identifiés</p>
          <p className="mt-1.5 text-2xl font-bold text-[#0B172A] tabular-nums">{metrics.identifiedCourses}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200">
          <p className="text-xs text-slate-500">Documents téléchargés</p>
          <p className="mt-1.5 text-2xl font-bold text-[#0D9488] tabular-nums">{metrics.downloadedDocs}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200">
          <p className="text-xs text-slate-500">Exercices identifiés</p>
          <p className="mt-1.5 text-2xl font-bold text-[#0B172A] tabular-nums">{metrics.identifiedExercises}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200">
          <p className="text-xs text-slate-500">Corrigés disponibles</p>
          <p className="mt-1.5 text-2xl font-bold text-[#0B172A] tabular-nums">{metrics.availableCorriges}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200">
          <p className="text-xs text-slate-500">Restant à importer</p>
          <p className="mt-1.5 text-2xl font-bold text-amber-700 tabular-nums">{metrics.remainingToImport}</p>
        </div>
      </section>

      {/* 8. AUTOMATISATION CONTRÔLÉE (6 explicit action buttons) */}
      <section className="bg-[#0B172A] text-white rounded-2xl p-5 border border-slate-800 space-y-3">
        <p className="text-xs font-semibold text-teal-300">
          Automatisation contrôlée (tu gardes la validation finale avant enregistrement)
        </p>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => void handleAnalyzeNow()}
            disabled={busyAction !== null}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#14B8A6] text-[#0B172A] text-xs font-bold hover:bg-teal-300 disabled:opacity-50 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Globe className="w-4 h-4" />
            <span>{busyAction === 'analyze' ? 'Analyse...' : 'ANALYSER MAINTENANT'}</span>
          </button>

          <button
            onClick={handleScanCourses}
            disabled={busyAction !== null}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 text-white text-xs font-semibold hover:bg-white/20 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <SearchCheck className="w-4 h-4 text-teal-300" />
            <span>SCANNER LES COURS</span>
          </button>

          <button
            onClick={() => void handleDownloadSelectedResources()}
            disabled={busyAction !== null}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 text-white text-xs font-semibold hover:bg-white/20 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-teal-300" />
            <span>
              {busyAction === 'download'
                ? 'Téléchargement...'
                : 'TÉLÉCHARGER LES RESSOURCES AUTORISÉES'}
            </span>
          </button>

          <button
            onClick={handleIdentifyGaps}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 text-white text-xs font-semibold hover:bg-white/20 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Layers className="w-4 h-4 text-teal-300" />
            <span>IDENTIFIER LES LACUNES</span>
          </button>

          <button
            onClick={() => {
              onOrganizeLibrary();
              setStatusMessage('Bibliothèque locale classée par matière, priorité et répétition espacée.');
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 text-white text-xs font-semibold hover:bg-white/20 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <FolderKanban className="w-4 h-4 text-teal-300" />
            <span>ORGANISER MA BIBLIOTHÈQUE</span>
          </button>

          <button
            onClick={() => {
              onPrepareJ10FromConnect();
              setStatusMessage('Programme Objectif J-10 actualisé selon tes cours et priorités.');
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 text-white text-xs font-semibold hover:bg-white/20 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Calendar className="w-4 h-4 text-teal-300" />
            <span>PRÉPARER MON PROGRAMME J-10</span>
          </button>
        </div>
      </section>

      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900 flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {statusMessage && (
        <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 text-sm text-teal-950 flex items-start gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* 2. CONNEXION AUX PLATEFORMES */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleAddPlatform}
          className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 space-y-4"
        >
          <h2 className="text-lg font-bold text-[#0B172A]">Ajouter une plateforme pédagogique</h2>
          <p className="text-xs text-slate-500">
            Ajoute n’importe quel site de formation, portail concours, bibliothèque ou espace étudiant auquel tu as accès.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => quickAddPreset('CAV Madagascar', 'https://cav.mg/', 'concours')}
              className="min-h-[36px] px-3 py-1 rounded-lg bg-[#F4F7FA] hover:bg-slate-200 text-xs font-semibold text-[#0B172A]"
            >
              + Ajouter cav.mg
            </button>
            <button
              type="button"
              onClick={() =>
                quickAddPreset('Portail Université / Bibliothèque', 'https://hal.science/', 'bibliotheque')
              }
              className="min-h-[36px] px-3 py-1 rounded-lg bg-[#F4F7FA] hover:bg-slate-200 text-xs font-semibold text-[#0B172A]"
            >
              + Exemple Bibliothèque ouverte
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Nom de la plateforme</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ex : Portail CAV, Espace Étudiant ENAM..."
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">URL du portail *</label>
            <input
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://cav.mg/"
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              URL de connexion (optionnelle si différente)
            </label>
            <input
              type="url"
              value={newLoginUrl}
              onChange={(e) => setNewLoginUrl(e.target.value)}
              placeholder="https://cav.mg/connexion"
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Catégorie</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as PlatformCategory)}
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm"
            >
              {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#0D9488] text-white text-sm font-semibold hover:bg-teal-700 inline-flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter la plateforme</span>
          </button>
        </form>

        {/* Connected Platforms List */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <h2 className="text-lg font-bold text-[#0B172A]">Plateformes connectées</h2>
          {platforms.length === 0 ? (
            <p className="text-sm text-slate-500">
              Aucune plateforme ajoutée pour l’instant. Ajoute CAV ou tout autre portail éducatif à gauche.
            </p>
          ) : (
            <div className="space-y-3">
              {platforms.map((plat) => {
                const hasMemToken = Boolean(ephemeralSessionTokens[plat.id]);
                return (
                  <div
                    key={plat.id}
                    className="p-4 rounded-xl bg-[#F4F7FA] border border-slate-200 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                          <span>{CATEGORY_LABELS[plat.category]}</span>
                          <span aria-hidden="true">·</span>
                          <span className={plat.accessible ? 'text-[#0D9488] font-semibold' : 'text-slate-600'}>
                            {plat.accessible
                              ? 'Accessible'
                              : plat.sessionStatus === 'auth_required'
                                ? 'Connexion requise'
                                : 'En attente d’analyse'}
                          </span>
                          {hasMemToken && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#0D9488] font-semibold">Session active en mémoire</span>
                            </>
                          )}
                        </div>
                        <p className="text-base font-bold text-[#0B172A] mt-0.5">{plat.name}</p>
                        <p className="text-xs text-slate-500 truncate">{plat.baseUrl}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                          href={plat.loginUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#0B172A] hover:bg-slate-100 inline-flex items-center gap-1.5"
                        >
                          <span>Connexion navigateur</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>

                        <button
                          onClick={() => {
                            setEditingSessionForId(editingSessionForId === plat.id ? null : plat.id);
                            setSessionTokenDraft(ephemeralSessionTokens[plat.id] || '');
                          }}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#0B172A] hover:bg-slate-100 inline-flex items-center gap-1.5"
                        >
                          <KeyRound className="w-3.5 h-3.5 text-[#0D9488]" />
                          <span>Session</span>
                        </button>

                        <button
                          onClick={() => void handleAnalyzeNow(plat.id)}
                          disabled={busyAction !== null}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0B172A] text-white text-xs font-semibold hover:bg-[#142542] inline-flex items-center gap-1.5"
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-teal-300" />
                          <span>Analyser</span>
                        </button>

                        <button
                          onClick={() => {
                            setEphemeralSessionTokens((prev) => {
                              const copy = { ...prev };
                              delete copy[plat.id];
                              return copy;
                            });
                            onDeletePlatform(plat.id);
                          }}
                          className="min-h-[38px] min-w-[38px] rounded-lg text-red-600 hover:bg-red-50 flex items-center justify-center"
                          aria-label="Supprimer cette connexion"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {editingSessionForId === plat.id && (
                      <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2">
                        <p className="text-xs text-slate-600">
                          Après t’être connecté(e) toi-même sur le portail, tu peux coller un jeton Bearer ou un en-tête de session temporaire (conservé uniquement en mémoire vive, jamais sauvegardé en clair sur disque ni envoyé à l’IA).
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <input
                            type="password"
                            value={sessionTokenDraft}
                            onChange={(e) => setSessionTokenDraft(e.target.value)}
                            placeholder="Bearer ... ou Cookie de session autorisé"
                            className="flex-1 min-w-[200px] min-h-[38px] px-3 rounded-lg border border-slate-200 bg-[#F4F7FA] text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setEphemeralSessionTokens((prev) => ({
                                ...prev,
                                [plat.id]: sessionTokenDraft.trim(),
                              }));
                              setEditingSessionForId(null);
                              setSessionTokenDraft('');
                              setStatusMessage('Session temporaire associée en mémoire sécurisée.');
                            }}
                            className="min-h-[38px] px-3.5 rounded-lg bg-[#0D9488] text-white text-xs font-semibold"
                          >
                            Activer pour cette session
                          </button>
                        </div>
                      </div>
                    )}

                    {plat.lastMessage && (
                      <p className="text-xs text-slate-600">{plat.lastMessage}</p>
                    )}

                    {plat.categoriesScanned.length > 0 && (
                      <p className="text-xs text-slate-500">
                        Rubriques explorées : {plat.categoriesScanned.join(' · ')}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3, 4 & 5. RESSOURCES DÉTECTÉES, PRIORITÉS P1/P2/P3 & CONTRÔLE AVANT ENREGISTREMENT */}
      <section className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0B172A]">
              Ressources pédagogiques repérées & sélection prioritaire
            </h2>
            <p className="text-xs text-slate-500">
              Coche les documents autorisés que tu souhaites télécharger et extraire hors ligne. Les cours similaires sont signalés mais jamais supprimés.
            </p>
          </div>
          {allDiscoveredResources.length > 0 && (
            <button
              onClick={() => void handleDownloadSelectedResources()}
              disabled={busyAction !== null}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-semibold hover:bg-teal-700 shrink-0"
            >
              Importer la sélection ({Object.values(selectedResourceIds).filter(Boolean).length})
            </button>
          )}
        </div>

        {allDiscoveredResources.length === 0 ? (
          <p className="text-sm text-slate-500">
            Lance « ANALYSER MAINTENANT » sur une plateforme connectée pour lister les cours, PDF, exercices et corrigés accessibles.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {allDiscoveredResources.map((res) => (
              <div key={res.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label className="flex items-start gap-3 cursor-pointer flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={Boolean(selectedResourceIds[res.id])}
                    disabled={res.imported}
                    onChange={(e) =>
                      setSelectedResourceIds((prev) => ({ ...prev, [res.id]: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#0D9488] mt-1 shrink-0"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`font-bold ${
                          res.priority === 1
                            ? 'text-[#0D9488]'
                            : res.priority === 2
                              ? 'text-[#0B172A]'
                              : 'text-slate-500'
                        }`}
                      >
                        PRIORITÉ {res.priority}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{res.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span className="uppercase">{res.kind}</span>
                      <span aria-hidden="true">·</span>
                      <span>{res.platformName}</span>
                      {res.imported && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#0D9488] font-semibold">Déjà hors ligne</span>
                        </>
                      )}
                    </div>

                    <p className="text-sm font-semibold text-[#0B172A]">{res.title}</p>

                    {res.similarToTitle && (
                      <p className="text-xs text-amber-800">
                        Similaire à « {res.similarToTitle} » ({res.similarityPercent}%) — conservé pour comparaison multi-sources.
                      </p>
                    )}
                  </div>
                </label>

                <div className="flex items-center gap-2 shrink-0 pl-7 sm:pl-0">
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#F4F7FA] text-xs font-medium text-[#0B172A] hover:bg-slate-200 inline-flex items-center gap-1"
                  >
                    <span>Ouvrir</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  {!res.imported && (
                    <button
                      onClick={() => setManualFallbackResource(res)}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Import manuel</span>
                    </button>
                  )}

                  {res.imported && res.importedCourseId && (
                    <button
                      onClick={() => onNavigate('cours', res.importedCourseId)}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#0B172A] text-white text-xs font-semibold"
                    >
                      Lire
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Manual / Browser-authorized fallback modal/inline panel */}
        {manualFallbackResource && (
          <div className="p-5 rounded-2xl bg-[#F4F7FA] border border-slate-300 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#0D9488]">
                  Procédure d’importation autorisée depuis ton navigateur
                </p>
                <p className="text-sm font-bold text-[#0B172A]">{manualFallbackResource.title}</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Si la plateforme protège le téléchargement automatique, ouvre la page avec ta session active, copie le texte ou télécharge le PDF puis importe-le via « Importation » ou colle le texte ci-dessous.
                </p>
              </div>
              <button
                onClick={() => setManualFallbackResource(null)}
                className="text-xs font-semibold text-slate-500 hover:text-[#0B172A]"
              >
                Fermer
              </button>
            </div>
            <textarea
              rows={5}
              value={manualPastedText}
              onChange={(e) => setManualPastedText(e.target.value)}
              placeholder="Colle ici le contenu du cours ou de l'exercice autorisé..."
              className="w-full p-3 rounded-xl border border-slate-200 bg-white text-sm"
            />
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleManualFallbackImport}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-semibold"
              >
                Enregistrer ce contenu hors ligne
              </button>
              <button
                onClick={() => onNavigate('importation')}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#0B172A]"
              >
                Importer un fichier PDF téléchargé
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Gap Report & Multi-Source Comparison */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Gap Report */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#0B172A]">Lacunes détectées</h2>
            <button
              onClick={handleIdentifyGaps}
              className="text-xs font-semibold text-[#0D9488] hover:underline"
            >
              Actualiser
            </button>
          </div>

          {!gapReport ? (
            <p className="text-sm text-slate-500">
              Clique sur « IDENTIFIER LES LACUNES » pour analyser les chapitres manquants et ta préparation J-10.
            </p>
          ) : (
            <div className="space-y-3 text-sm">
              <p className="p-3.5 rounded-xl bg-[#F4F7FA] text-[#0B172A] font-medium">
                {gapReport.j10ReadinessSummary}
              </p>
              {gapReport.missingChapters.length > 0 && (
                <ul className="space-y-2">
                  {gapReport.missingChapters.map((mc, idx) => (
                    <li key={idx} className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950">
                      <span className="font-bold">{mc.subject} : </span>
                      {mc.recommendation}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* 7. COMPARAISON DES SOURCES */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0B172A]">Comparaison des sources</h2>
              <p className="text-xs text-slate-500">
                Compare plusieurs cours sur le même thème en conservant chaque provenance et sans jamais mélanger les corrigés officiels.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={compareSubject}
              onChange={(e) => setCompareSubject(e.target.value as SubjectName)}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 bg-[#F4F7FA] text-sm"
            >
              {subjectsWithMultiSources.map(({ subj, count }) => (
                <option key={subj} value={subj}>
                  {subj} ({count} source{count > 1 ? 's' : ''})
                </option>
              ))}
            </select>

            <button
              onClick={() => void handleRunComparison()}
              disabled={busyAction !== null}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0B172A] text-white text-xs font-semibold hover:bg-[#142542] inline-flex items-center gap-2"
            >
              <GitCompare className="w-4 h-4 text-teal-300" />
              <span>{busyAction === 'compare' ? 'Comparaison...' : 'Comparer et synthétiser'}</span>
            </button>
          </div>

          {comparisonResult && (
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-[#F4F7FA] space-y-1.5">
                  <p className="text-xs font-bold text-[#0D9488]">Explications complémentaires</p>
                  <ul className="list-disc pl-4 text-xs text-slate-700 space-y-1">
                    {comparisonResult.complementaryInsights.map((ins, i) => (
                      <li key={i}>{ins}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 rounded-xl bg-[#F4F7FA] space-y-1.5">
                  <p className="text-xs font-bold text-[#0B172A]">Différences & corrigés par source</p>
                  <ul className="list-disc pl-4 text-xs text-slate-700 space-y-1">
                    {comparisonResult.differencesDetected.map((dif, i) => (
                      <li key={i}>{dif}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0B172A] text-white space-y-1.5">
                <p className="text-xs font-bold text-teal-300">Synthèse pédagogique consolidée</p>
                <p className="text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                  {comparisonResult.consolidatedSynthesis}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-500">
                  Corrigés officiels isolés par provenance :
                </p>
                {comparisonResult.sources.map((src) => (
                  <div key={src.courseId} className="p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                    <p className="font-bold text-[#0B172A]">
                      {src.title} — {src.sourceLabel}
                    </p>
                    {src.officialAnswers.length === 0 ? (
                      <p className="text-slate-500">Aucun corrigé officiel dans cette source.</p>
                    ) : (
                      <ul className="list-disc pl-4 text-slate-700">
                        {src.officialAnswers.map((ans, j) => (
                          <li key={j}>{ans}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

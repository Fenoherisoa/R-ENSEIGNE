import express from 'express';
import http from 'http';
import path from 'path';
import dns from 'dns/promises';
import net from 'net';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '15mb' }));

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiAvailable: Boolean(getAiClient()),
    timestamp: Date.now(),
  });
});

app.post('/api/tutor/explain', async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_UNAVAILABLE',
        message: 'Mode hors ligne actif ou clé Gemini non configurée.',
      });
      return;
    }

    const {
      courseTitle,
      courseContent,
      question,
      level,
      includeMalagasy,
      exerciseMode,
      allowDirectAnswer,
    } = req.body as {
      courseTitle?: string;
      courseContent?: string;
      question: string;
      level?: 'debutant' | 'intermediaire' | 'avance';
      includeMalagasy?: boolean;
      exerciseMode?: boolean;
      allowDirectAnswer?: boolean;
    };

    if (!question || typeof question !== 'string') {
      res.status(400).json({ error: 'INVALID_INPUT', message: 'Question requise.' });
      return;
    }

    const levelInstruction =
      level === 'debutant'
        ? 'Niveau Débutant : utilise des phrases très simples, des analogies concrètes du quotidien à Madagascar, et évite le jargon non expliqué.'
        : level === 'avance'
          ? 'Niveau Avancé : raisonnement rigoureux de niveau concours administratif malgache (ENAM/Inspecteur/Administrateur), structure juridique ou mathématique précise.'
          : 'Niveau Intermédiaire : explication détaillée, méthodique, étape par étape avec exemples.';

    const exerciseRule =
      exerciseMode && !allowDirectAnswer
        ? "RÈGLE PÉDAGOGIQUE STRICTE : L'utilisateur travaille sur un exercice et n'a pas demandé la réponse finale. Ne donne JAMAIS la réponse directe. Donne uniquement des indices, la méthode, ou une question intermédiaire pour le faire réfléchir."
        : '';

    const systemInstruction = `Tu es R-ENSEIGNE, un professeur particulier expert dans la préparation aux concours administratifs malgaches (ENAM, Magistrature, Police, Douanes, Finances, Enseignement).
Règles strictes :
1. Appuie-toi prioritairement sur le contenu du cours fourni ci-dessous.
2. Si une information ne figure pas dans le cours fourni, indique clairement "[Hors support importé — apport pédagogique]" et ne prétends jamais qu'elle vient du document.
3. ${levelInstruction}
4. ${exerciseRule}
5. ${includeMalagasy ? 'Ajoute systématiquement une section "Fanazavana fanampiny amin’ny teny malagasy" claire et naturelle.' : 'Réponds en français clair et structuré.'}`;

    const prompt = `Cours de référence : ${courseTitle || 'Non précisé'}
Extrait du cours importé :
"""
${(courseContent || '').slice(0, 12000)}
"""

Demande de l'apprenant :
${question}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            explanationFr: {
              type: Type.STRING,
              description: 'Explication pédagogique progressive en français.',
            },
            simpleReformulation: {
              type: Type.STRING,
              description: 'Reformulation de la notion difficile en français très simple.',
            },
            explanationMg: {
              type: Type.STRING,
              description: 'Explication complémentaire en malagasy (ou chaîne vide si non demandée).',
            },
            concreteExample: {
              type: Type.STRING,
              description: 'Exemple concret adapté au contexte malgache ou du concours.',
            },
            stepByStep: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Étapes de raisonnement ou de calcul numérotées.',
            },
            alternativeMethod: {
              type: Type.STRING,
              description: 'Autre méthode de résolution ou d’approche.',
            },
            sourcedFromCourse: {
              type: Type.BOOLEAN,
              description: 'Vrai si la réponse provient directement du support importé, faux si c’est un complément pédagogique.',
            },
            comprehensionCheck: {
              type: Type.STRING,
              description: 'Une question courte pour vérifier si l’apprenant a compris.',
            },
          },
          required: ['explanationFr', 'simpleReformulation', 'concreteExample', 'stepByStep', 'sourcedFromCourse'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({ source: 'gemini', data: parsed });
  } catch (err) {
    console.error('Gemini explain error:', err);
    res.status(502).json({
      error: 'GEMINI_ERROR',
      message: err instanceof Error ? err.message : 'Erreur du service Gemini',
    });
  }
});

app.post('/api/tutor/evaluate', async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_UNAVAILABLE',
        message: 'Mode hors ligne actif.',
      });
      return;
    }

    const { promptText, expectedAnswer, studentAnswer, courseContext } = req.body as {
      promptText: string;
      expectedAnswer: string;
      studentAnswer: string;
      courseContext?: string;
    };

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Énoncé : ${promptText}
Réponse attendue / référence : ${expectedAnswer}
Réponse de l'étudiant : ${studentAnswer}
Contexte du cours : ${(courseContext || '').slice(0, 4000)}`,
      config: {
        systemInstruction:
          'Tu es un correcteur de concours administratif malgache. Identifie avec bienveillance les erreurs précises dans la réponse de l’étudiant, explique pourquoi c’est faux ou incomplet, propose une autre méthode de résolution, et attribue un score de 0 à 100.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            isCorrect: { type: Type.BOOLEAN },
            detectedErrors: { type: Type.ARRAY, items: { type: Type.STRING } },
            whyWrong: { type: Type.STRING },
            detailedExplanation: { type: Type.STRING },
            alternativeMethod: { type: Type.STRING },
            malagasyTip: { type: Type.STRING },
          },
          required: ['score', 'isCorrect', 'detectedErrors', 'whyWrong', 'detailedExplanation'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({ source: 'gemini', data: parsed });
  } catch (err) {
    console.error('Gemini evaluate error:', err);
    res.status(502).json({
      error: 'GEMINI_ERROR',
      message: err instanceof Error ? err.message : 'Erreur d’évaluation Gemini',
    });
  }
});

app.post('/api/ocr', async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_UNAVAILABLE', message: 'OCR en ligne indisponible hors ligne.' });
      return;
    }

    const { imageBase64, mimeType } = req.body as { imageBase64: string; mimeType: string };
    if (!imageBase64 || !mimeType) {
      res.status(400).json({ error: 'INVALID_INPUT', message: 'Image requise.' });
      return;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: imageBase64,
            },
          },
          {
            text: 'Transcris fidèlement tout le texte de ce document pédagogique (titres, chapitres, paragraphes, tableaux en texte structuré, formules mathématiques et exercices avec leurs corrigés éventuels). N’invente rien.',
          },
        ],
      },
    });

    res.json({ text: response.text ?? '' });
  } catch (err) {
    console.error('Gemini OCR error:', err);
    res.status(502).json({
      error: 'GEMINI_ERROR',
      message: err instanceof Error ? err.message : 'Erreur OCR Gemini',
    });
  }
});

// --- R-ENSEIGNE CONNECT (SSRF-guarded multi-platform analyzer & authorized fetcher) ---

function isPrivateOrBlockedIp(ip: string): boolean {
  const cleaned = ip.replace(/^::ffff:/, '');
  if (net.isIPv4(cleaned)) {
    const parts = cleaned.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a >= 224) return true;
    return false;
  }
  const lower = cleaned.toLowerCase();
  if (lower === '::1' || lower === '::' || lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80')) {
    return true;
  }
  return false;
}

async function assertSafeExternalUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('URL invalide.');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Seuls les protocoles HTTP et HTTPS sont autorisés.');
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  ) {
    throw new Error('Adresse locale ou interne non autorisée.');
  }
  if (net.isIP(host)) {
    if (isPrivateOrBlockedIp(host)) {
      throw new Error('Adresse IP privée ou réservée non autorisée.');
    }
    return parsed;
  }
  const resolved = await dns.lookup(host, { all: true });
  if (!resolved || resolved.length === 0) {
    throw new Error('Nom de domaine introuvable.');
  }
  for (const addr of resolved) {
    if (isPrivateOrBlockedIp(addr.address)) {
      throw new Error('Résolution vers une adresse IP privée interdite.');
    }
  }
  return parsed;
}

async function safeExternalFetch(
  targetUrl: string,
  sessionAuthHeader?: string
): Promise<{ ok: boolean; status: number; finalUrl: string; contentType: string; buffer: Buffer; authRequired: boolean }> {
  let currentUrl = targetUrl;
  for (let hop = 0; hop < 3; hop++) {
    const safeUrl = await assertSafeExternalUrl(currentUrl);
    const headers: Record<string, string> = {
      'User-Agent': 'R-ENSEIGNE-Connect/1.0 (+https://r-enseigne.local)',
      Accept: 'text/html,application/xhtml+xml,application/pdf,text/plain;q=0.9,*/*;q=0.8',
    };
    if (sessionAuthHeader && sessionAuthHeader.trim()) {
      const trimmed = sessionAuthHeader.trim();
      if (/^bearer\s+/i.test(trimmed)) headers['Authorization'] = trimmed;
      else headers['Cookie'] = trimmed;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    let response: Response;
    try {
      response = await fetch(safeUrl.toString(), {
        method: 'GET',
        headers,
        redirect: 'manual',
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    if (response.status >= 300 && response.status < 400) {
      const loc = response.headers.get('location');
      if (!loc) break;
      const nextUrl = new URL(loc, safeUrl).toString();
      if (/login|signin|connexion|auth/i.test(nextUrl)) {
        return {
          ok: false,
          status: response.status,
          finalUrl: nextUrl,
          contentType: 'text/html',
          buffer: Buffer.alloc(0),
          authRequired: true,
        };
      }
      currentUrl = nextUrl;
      continue;
    }

    if (response.status === 401 || response.status === 403) {
      return {
        ok: false,
        status: response.status,
        finalUrl: currentUrl,
        contentType: response.headers.get('content-type') || '',
        buffer: Buffer.alloc(0),
        authRequired: true,
      };
    }

    const arrayBuf = await response.arrayBuffer();
    const maxBytes = 14 * 1024 * 1024;
    if (arrayBuf.byteLength > maxBytes) {
      throw new Error('Fichier trop volumineux (> 14 Mo).');
    }

    return {
      ok: response.ok,
      status: response.status,
      finalUrl: currentUrl,
      contentType: response.headers.get('content-type') || 'text/plain',
      buffer: Buffer.from(arrayBuf),
      authRequired: false,
    };
  }

  return {
    ok: false,
    status: 310,
    finalUrl: currentUrl,
    contentType: 'text/plain',
    buffer: Buffer.alloc(0),
    authRequired: false,
  };
}

function stripHtmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<\/(p|div|h1|h2|h3|h4|li|tr|section|article)>/gi, '\n')
    .replace(/<td[^>]*>/gi, ' | ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#039;/gi, "'")
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractLinksAndMetadata(html: string, pageUrl: string) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const pageTitle = titleMatch ? stripHtmlToText(titleMatch[1]) : pageUrl;

  const anchorRegex = /<a\s+[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  const links: { url: string; label: string }[] = [];
  const seen = new Set<string>();
  let m: RegExpExecArray | null;

  while ((m = anchorRegex.exec(html)) !== null) {
    const rawHref = m[1].trim();
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('javascript:')) {
      continue;
    }
    try {
      const abs = new URL(rawHref, pageUrl).toString();
      // Exclude video platforms and video files strictly
      if (/\.(mp4|mkv|avi|mov|webm)(\?|$)/i.test(abs) || /youtube\.com|youtu\.be|vimeo\.com/i.test(abs)) {
        continue;
      }
      const label = stripHtmlToText(m[2]).slice(0, 140);
      if (!seen.has(abs) && label.length >= 2) {
        seen.add(abs);
        links.push({ url: abs, label });
      }
    } catch {
      // Ignore malformed relative hrefs
    }
  }

  return { pageTitle, links, bodyText: stripHtmlToText(html) };
}

app.post('/api/connect/analyze', async (req, res) => {
  try {
    const { baseUrl, sessionHeader } = req.body as {
      baseUrl: string;
      sessionHeader?: string;
    };
    if (!baseUrl || typeof baseUrl !== 'string') {
      res.status(400).json({ error: 'URL de plateforme requise.' });
      return;
    }

    const rootParsed = await assertSafeExternalUrl(baseUrl);
    const rootOrigin = rootParsed.origin;

    const rootFetch = await safeExternalFetch(rootParsed.toString(), sessionHeader);
    if (rootFetch.authRequired) {
      res.json({
        accessible: false,
        authRequired: true,
        categoriesScanned: [],
        resources: [],
        message:
          'Cette plateforme demande une authentification active. Connecte-toi dans ton navigateur via le lien sécurisé puis importe tes documents autorisés.',
      });
      return;
    }
    if (!rootFetch.ok) {
      res.json({
        accessible: false,
        authRequired: false,
        categoriesScanned: [],
        resources: [],
        message: `La plateforme a répondu avec le statut HTTP ${rootFetch.status}.`,
      });
      return;
    }

    const pagesToScan: { url: string; label: string; html: string; text: string }[] = [];
    const rootHtml = rootFetch.buffer.toString('utf8');
    const rootParsedMeta = extractLinksAndMetadata(rootHtml, rootFetch.finalUrl);
    pagesToScan.push({
      url: rootFetch.finalUrl,
      label: rootParsedMeta.pageTitle || 'Accueil',
      html: rootHtml,
      text: rootParsedMeta.bodyText,
    });

    // Discover up to 5 internal category/rubric pages (do not stop at homepage!)
    const categoryCandidates = rootParsedMeta.links
      .filter((l) => {
        try {
          const u = new URL(l.url);
          if (u.origin !== rootOrigin) return false;
          if (/\.pdf(\?|$)/i.test(l.url)) return false;
          if (/logout|deconnexion|register|panier|cart/i.test(l.url)) return false;
          return /cours|matiere|concours|exercice|corrige|fiche|chapitre|categorie|programme|document|droit|math|francais|economie|histoire|geographie|logique|culture|bibliotheque|module/i.test(
            `${l.url} ${l.label}`
          );
        } catch {
          return false;
        }
      })
      .slice(0, 5);

    for (const cat of categoryCandidates) {
      try {
        const sub = await safeExternalFetch(cat.url, sessionHeader);
        if (sub.ok && sub.contentType.includes('text/html')) {
          const subHtml = sub.buffer.toString('utf8');
          const subMeta = extractLinksAndMetadata(subHtml, sub.finalUrl);
          pagesToScan.push({
            url: sub.finalUrl,
            label: cat.label || subMeta.pageTitle,
            html: subHtml,
            text: subMeta.bodyText,
          });
        }
      } catch {
        // Ignore single subpage failure while keeping accessible categories
      }
    }

    // Aggregate discovered educational resources across all scanned pages
    const discovered: {
      title: string;
      url: string;
      kind: 'cours' | 'pdf' | 'exercice' | 'corrige' | 'fiche' | 'complement';
      categoryLabel: string;
      snippet: string;
      downloadable: boolean;
    }[] = [];
    const seenUrls = new Set<string>();

    for (const pg of pagesToScan) {
      const meta = extractLinksAndMetadata(pg.html, pg.url);
      // Include the category page itself if it has substantive educational prose
      if (pg.text.length > 350 && !seenUrls.has(pg.url)) {
        seenUrls.add(pg.url);
        discovered.push({
          title: pg.label.slice(0, 120),
          url: pg.url,
          kind: /exercice|qcm|sujet/i.test(`${pg.label} ${pg.text.slice(0, 400)}`)
            ? 'exercice'
            : /corrige|correction/i.test(pg.label)
              ? 'corrige'
              : /fiche|resume/i.test(pg.label)
                ? 'fiche'
                : 'cours',
          categoryLabel: pg.label,
          snippet: pg.text.slice(0, 320),
          downloadable: true,
        });
      }

      for (const link of meta.links) {
        if (seenUrls.has(link.url)) continue;
        try {
          const u = new URL(link.url);
          if (u.origin !== rootOrigin && !/\.pdf(\?|$)/i.test(link.url)) continue;
        } catch {
          continue;
        }
        const combined = `${link.label} ${link.url}`.toLowerCase();
        const isPdf = /\.pdf(\?|$)/i.test(link.url);
        const isEdu =
          isPdf ||
          /cours|lecon|chapitre|exercice|qcm|sujet|annale|corrige|correction|fiche|resume|concours|math|droit|economie|francais|histoire|geographie|logique|culture/.test(
            combined
          );
        if (!isEdu) continue;

        seenUrls.add(link.url);
        discovered.push({
          title: link.label,
          url: link.url,
          kind: isPdf
            ? 'pdf'
            : /corrige|correction/i.test(combined)
              ? 'corrige'
              : /exercice|qcm|sujet|annale/i.test(combined)
                ? 'exercice'
                : /fiche|resume|synthese/i.test(combined)
                  ? 'fiche'
                  : 'cours',
          categoryLabel: pg.label,
          snippet: `Repéré dans la rubrique « ${pg.label} »`,
          downloadable: true,
        });
      }
    }

    const authWallDetected = /connexion|se connecter|mot de passe|abonnement|espace membre/i.test(
      rootParsedMeta.bodyText.slice(0, 2500)
    );

    res.json({
      accessible: true,
      authRequired: authWallDetected && discovered.length === 0,
      categoriesScanned: pagesToScan.map((p) => p.label),
      resources: discovered.slice(0, 45),
      message: authWallDetected
        ? `Page publique et ${pagesToScan.length} rubrique(s) analysées. Les contenus privés nécessitent ta session navigateur.`
        : `${pagesToScan.length} rubrique(s) analysées avec succès.`,
    });
  } catch (err) {
    res.status(400).json({
      accessible: false,
      authRequired: false,
      categoriesScanned: [],
      resources: [],
      message: err instanceof Error ? err.message : 'Erreur lors de l’analyse de la plateforme.',
    });
  }
});

app.post('/api/connect/fetch-resource', async (req, res) => {
  try {
    const { resourceUrl, sessionHeader } = req.body as {
      resourceUrl: string;
      sessionHeader?: string;
    };
    if (!resourceUrl || typeof resourceUrl !== 'string') {
      res.status(400).json({ error: 'URL de ressource requise.' });
      return;
    }

    const safe = await assertSafeExternalUrl(resourceUrl);
    const fetched = await safeExternalFetch(safe.toString(), sessionHeader);

    if (fetched.authRequired) {
      res.json({
        blocked: true,
        reason: 'Authentification requise par la plateforme. Télécharge le document depuis ta session navigateur puis importe-le.',
      });
      return;
    }
    if (!fetched.ok) {
      res.json({
        blocked: true,
        reason: `Téléchargement refusé (HTTP ${fetched.status}). Utilise l’importation manuelle depuis ton navigateur.`,
      });
      return;
    }

    const ct = fetched.contentType.toLowerCase();
    if (ct.startsWith('video/')) {
      res.json({
        blocked: true,
        reason: 'Les vidéos sont exclues par la politique pédagogique de R-ENSEIGNE.',
      });
      return;
    }

    if (ct.includes('application/pdf') || /\.pdf(\?|$)/i.test(fetched.finalUrl)) {
      res.json({
        blocked: false,
        kind: 'pdf',
        mimeType: 'application/pdf',
        sizeBytes: fetched.buffer.byteLength,
        base64: fetched.buffer.toString('base64'),
        finalUrl: fetched.finalUrl,
      });
      return;
    }

    if (ct.startsWith('image/')) {
      res.json({
        blocked: false,
        kind: 'image',
        mimeType: ct.split(';')[0],
        sizeBytes: fetched.buffer.byteLength,
        base64: fetched.buffer.toString('base64'),
        finalUrl: fetched.finalUrl,
      });
      return;
    }

    const rawStr = fetched.buffer.toString('utf8');
    const cleanText = ct.includes('html') ? stripHtmlToText(rawStr) : rawStr;
    res.json({
      blocked: false,
      kind: 'text',
      mimeType: ct.split(';')[0] || 'text/plain',
      sizeBytes: fetched.buffer.byteLength,
      text: cleanText,
      base64: fetched.buffer.toString('base64'),
      finalUrl: fetched.finalUrl,
    });
  } catch (err) {
    res.status(400).json({
      blocked: true,
      reason: err instanceof Error ? err.message : 'Erreur de récupération autorisée.',
    });
  }
});

app.post('/api/connect/synthesize', async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_UNAVAILABLE' });
      return;
    }

    const { theme, sources } = req.body as {
      theme: string;
      sources: { title: string; sourceLabel: string; excerpt: string; officialAnswers: string[] }[];
    };

    if (!theme || !Array.isArray(sources) || sources.length === 0) {
      res.status(400).json({ error: 'Données de comparaison invalides.' });
      return;
    }

    const promptText = sources
      .map(
        (s, idx) =>
          `Source ${idx + 1} (${s.sourceLabel} — ${s.title}):\n${s.excerpt.slice(0, 2200)}\nCorrigés officiels de cette source : ${
            s.officialAnswers.length > 0 ? s.officialAnswers.join(' | ') : 'Aucun'
          }`
      )
      .join('\n\n---\n\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Thème comparé : ${theme}\n\n${promptText}`,
      config: {
        systemInstruction:
          'Tu compares plusieurs sources pédagogiques pour un concours administratif malgache. Cite toujours la provenance exacte de chaque explication, identifie les apports complémentaires et différences, et ne mélange JAMAIS les corrigés officiels sans rappeler leur source.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            complementaryInsights: { type: Type.ARRAY, items: { type: Type.STRING } },
            differencesDetected: { type: Type.ARRAY, items: { type: Type.STRING } },
            consolidatedSynthesis: { type: Type.STRING },
          },
          required: ['complementaryInsights', 'differencesDetected', 'consolidatedSynthesis'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json({ data: parsed });
  } catch (err) {
    res.status(502).json({
      error: 'GEMINI_ERROR',
      message: err instanceof Error ? err.message : 'Erreur de synthèse Gemini.',
    });
  }
});

async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`R-ENSEIGNE server listening on http://localhost:${PORT}`);
  });
}

startServer();

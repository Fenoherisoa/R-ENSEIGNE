export function formatFormulaForSpeech(text: string): string {
  return text
    .replace(/≥/g, ' supérieur ou égal à ')
    .replace(/≤/g, ' inférieur ou égal à ')
    .replace(/≠/g, ' différent de ')
    .replace(/≈/g, ' environ égal à ')
    .replace(/=/g, ' est égal à ')
    .replace(/\+/g, ' plus ')
    .replace(/\s-\s/g, ' moins ')
    .replace(/×|\*/g, ' multiplié par ')
    .replace(/÷|\//g, ' divisé par ')
    .replace(/π/g, ' pi ')
    .replace(/²/g, ' au carré ')
    .replace(/³/g, ' au cube ')
    .replace(/√([a-zA-Z0-9]+)/g, ' racine carrée de $1 ')
    .replace(/(\d+)\s*%/g, ' $1 pour cent ')
    .replace(/km\/h/gi, ' kilomètres par heure ')
    .replace(/m\/s/gi, ' mètres par seconde ')
    .replace(/m²/gi, ' mètres carrés ')
    .replace(/m³/gi, ' mètres cubes ')
    .replace(/\bCTD\b/g, ' Collectivités Territoriales Décentralisées ')
    .replace(/\bHCC\b/g, ' Haute Cour Constitutionnelle ')
    .replace(/\bPIB\b/g, ' Produit Intérieur Brut ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getFrenchVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const all = window.speechSynthesis.getVoices();
  const fr = all.filter((v) => v.lang.toLowerCase().startsWith('fr'));
  return fr.length > 0 ? fr : all;
}

export function speakParagraph(params: {
  text: string;
  rate: number;
  voiceURI?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  window.speechSynthesis.cancel();
  const speechReady = formatFormulaForSpeech(params.text);
  const utterance = new SpeechSynthesisUtterance(speechReady);
  utterance.lang = 'fr-FR';
  utterance.rate = Math.max(0.6, Math.min(2.0, params.rate));
  utterance.pitch = 1.0;

  const voices = getFrenchVoices();
  if (params.voiceURI) {
    const match = voices.find((v) => v.voiceURI === params.voiceURI);
    if (match) utterance.voice = match;
  } else {
    const localFr = voices.find((v) => v.localService && v.lang.toLowerCase().startsWith('fr'));
    if (localFr) utterance.voice = localFr;
    else if (voices[0]) utterance.voice = voices[0];
  }

  utterance.onstart = () => params.onStart?.();
  utterance.onend = () => params.onEnd?.();
  utterance.onerror = () => params.onError?.();

  window.speechSynthesis.speak(utterance);
  return true;
}

export function pauseSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.resume();
  }
}

export function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

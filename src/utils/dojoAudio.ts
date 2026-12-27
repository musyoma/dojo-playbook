let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtor) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtor();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

/**
 * Suara gong / bel dojo metalik sintetis (Web Audio API, tanpa file MP3 eksternal).
 */
export function playDojoGong(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const partials = [
    { freq: 196, gain: 0.28, decay: 2.1 },
    { freq: 294, gain: 0.18, decay: 1.7 },
    { freq: 523.25, gain: 0.14, decay: 1.3 },
    { freq: 784, gain: 0.08, decay: 0.9 },
  ];

  partials.forEach((p) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(p.freq, now);
    osc.frequency.exponentialRampToValueAtTime(p.freq * 0.985, now + p.decay);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(p.gain, now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0008, now + p.decay);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + p.decay + 0.05);
  });
}

/**
 * 3 bunyi peringatan tajam untuk 10 detik terakhir ronde.
 */
export function playWarningBeep(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  [0, 0.16, 0.32].forEach((offset) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, now + offset);
    g.gain.setValueAtTime(0.001, now + offset);
    g.gain.linearRampToValueAtTime(0.09, now + offset + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.12);
  });
}

/**
 * Alarm buzzer pendek khusus batas waktu 30 detik ground fighting Kudo.
 */
export function playGroundLimitBuzzer(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  [0, 0.24].forEach((offset) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, now + offset);
    osc.frequency.linearRampToValueAtTime(340, now + offset + 0.19);
    g.gain.setValueAtTime(0.001, now + offset);
    g.gain.linearRampToValueAtTime(0.11, now + offset + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.2);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.21);
  });
}

/**
 * Pelafalan istilah Jepang / Portugis via Web Speech API dengan fallback natural.
 */
export function speakTerm(text: string, lang: 'ja-JP' | 'pt-BR' | 'id-ID'): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = 0.92;
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find((v) =>
      v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase())
    );
    if (match) utter.voice = match;
    window.speechSynthesis.speak(utter);
  } catch {
    // Abaikan jika browser membatasi TTS
  }
}

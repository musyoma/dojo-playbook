let sharedCtx: AudioContext | null = null;
let masterGainNode: GainNode | null = null;
let shaperNode: WaveShaperNode | null = null;
let compressorNode: DynamicsCompressorNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let masterVolumePercent = 120; // 0 - 200 (%)

export type VoiceAccentMode = 'auto' | 'en' | 'id';

/**
 * Kurva soft-clip saturation halus (tanh) agar volume boost 150%-200%
 * terdengar jauh lebih lantang (RMS tinggi) di speaker HP tanpa pecah kasar.
 */
function makeSoftClipCurve(amount = 1.65): Float32Array<ArrayBuffer> {
  const samples = 2048;
  const buf = new ArrayBuffer(samples * 4);
  const curve = new Float32Array(buf);
  const norm = Math.tanh(amount);
  for (let i = 0; i < samples; i += 1) {
    const x = (i * 2) / samples - 1;
    curve[i] = Math.tanh(x * amount) / norm;
  }
  return curve;
}

function ensureAudioGraph(): { ctx: AudioContext; out: AudioNode } | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtor) return null;

  if (!sharedCtx) {
    sharedCtx = new AudioCtor();
    masterGainNode = sharedCtx.createGain();
    shaperNode = sharedCtx.createWaveShaper();
    compressorNode = sharedCtx.createDynamicsCompressor();

    shaperNode.curve = makeSoftClipCurve(1.65);
    shaperNode.oversample = '2x';

    // Limiter / Compressor ketat agar boost hingga 200% tetap jernih di speaker HP
    compressorNode.threshold.setValueAtTime(-12, sharedCtx.currentTime);
    compressorNode.knee.setValueAtTime(8, sharedCtx.currentTime);
    compressorNode.ratio.setValueAtTime(14, sharedCtx.currentTime);
    compressorNode.attack.setValueAtTime(0.0015, sharedCtx.currentTime);
    compressorNode.release.setValueAtTime(0.12, sharedCtx.currentTime);

    masterGainNode.gain.setValueAtTime(
      Math.max(0, Math.min(2.0, masterVolumePercent / 100)),
      sharedCtx.currentTime
    );

    masterGainNode.connect(shaperNode);
    shaperNode.connect(compressorNode);
    compressorNode.connect(sharedCtx.destination);
  }

  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }

  return masterGainNode ? { ctx: sharedCtx, out: masterGainNode } : null;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.5);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

export function setAudioMasterVolume(percent: number): void {
  const clamped = Math.max(0, Math.min(200, Number.isFinite(percent) ? percent : 120));
  masterVolumePercent = clamped;
  if (sharedCtx && masterGainNode) {
    masterGainNode.gain.setTargetAtTime(clamped / 100, sharedCtx.currentTime, 0.015);
  }
}

export function getAudioMasterVolume(): number {
  return masterVolumePercent;
}

/**
 * Helper: 1 pukulan Bel Tinju Logam sintetis (metallic inharmonic harmonics + mallet click).
 */
function strikeBoxingBell(
  ctx: AudioContext,
  out: AudioNode,
  startTime: number,
  decaySec: number,
  intensity = 1
): void {
  const partials = [
    { freq: 698, gain: 0.42, decay: decaySec },
    { freq: 1046.5, gain: 0.28, decay: decaySec * 0.9 },
    { freq: 1568, gain: 0.22, decay: decaySec * 0.72 },
    { freq: 2217, gain: 0.16, decay: decaySec * 0.55 },
    { freq: 2960, gain: 0.1, decay: decaySec * 0.42 },
    { freq: 3820, gain: 0.06, decay: decaySec * 0.3 },
  ];

  partials.forEach((p, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(p.freq, startTime);
    osc.frequency.exponentialRampToValueAtTime(p.freq * 0.992, startTime + p.decay);

    g.gain.setValueAtTime(0.0008, startTime);
    g.gain.linearRampToValueAtTime(p.gain * intensity, startTime + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0008, startTime + p.decay);

    osc.connect(g);
    g.connect(out);
    osc.start(startTime);
    osc.stop(startTime + p.decay + 0.04);
  });

  // Transien pukulan palu logam singkat agar tajam menembus kebisingan dojo
  const hit = ctx.createBufferSource();
  hit.buffer = getNoiseBuffer(ctx);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(3400, startTime);
  bp.Q.setValueAtTime(2.6, startTime);

  const hg = ctx.createGain();
  hg.gain.setValueAtTime(0.001, startTime);
  hg.gain.linearRampToValueAtTime(0.45 * intensity, startTime + 0.002);
  hg.gain.exponentialRampToValueAtTime(0.001, startTime + 0.032);

  hit.connect(bp);
  bp.connect(hg);
  hg.connect(out);
  hit.start(startTime);
  hit.stop(startTime + 0.045);
}

/**
 * 1. Mulai Ronde (Start): 1× Bel Tinju Logam panjang bergema.
 */
export function playBoxingBellStart(): void {
  const graph = ensureAudioGraph();
  if (!graph) return;
  strikeBoxingBell(graph.ctx, graph.out, graph.ctx.currentTime + 0.01, 2.1, 1.0);
}

/**
 * 2. Selesai Ronde (Stop): 3× Bel Tinju Cepat (Ding-Ding-Ding!).
 */
export function playBoxingBellStop(): void {
  const graph = ensureAudioGraph();
  if (!graph) return;
  const now = graph.ctx.currentTime + 0.01;
  strikeBoxingBell(graph.ctx, graph.out, now, 0.55, 0.92);
  strikeBoxingBell(graph.ctx, graph.out, now + 0.22, 0.55, 0.95);
  strikeBoxingBell(graph.ctx, graph.out, now + 0.44, 1.85, 1.05);
}

/**
 * Helper: 1 ketukan kayu dojo tajam (Hyoshigi / Clapper).
 */
function strikeWoodClapper(ctx: AudioContext, out: AudioNode, startTime: number, gainScale = 1): void {
  [
    { freq: 1850, q: 7.5, gain: 0.95, decay: 0.075 },
    { freq: 2750, q: 9.0, gain: 0.65, decay: 0.055 },
  ].forEach((band) => {
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(band.freq, startTime);
    bp.Q.setValueAtTime(band.q, startTime);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(band.gain * gainScale, startTime + 0.002);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + band.decay);

    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start(startTime);
    src.stop(startTime + band.decay + 0.02);
  });

  const osc = ctx.createOscillator();
  const og = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1180, startTime);
  osc.frequency.exponentialRampToValueAtTime(520, startTime + 0.04);
  og.gain.setValueAtTime(0.001, startTime);
  og.gain.linearRampToValueAtTime(0.55 * gainScale, startTime + 0.002);
  og.gain.exponentialRampToValueAtTime(0.001, startTime + 0.05);
  osc.connect(og);
  og.connect(out);
  osc.start(startTime);
  osc.stop(startTime + 0.06);
}

/**
 * 3. Peringatan Akhir (Warning 10s / 15s / 30s): 3× Ketukan Kayu Dojo (Clapper / Hyoshigi).
 */
export function playClapperWarning(): void {
  const graph = ensureAudioGraph();
  if (!graph) return;
  const now = graph.ctx.currentTime + 0.01;
  [0, 0.17, 0.34].forEach((offset, idx) => {
    strikeWoodClapper(graph.ctx, graph.out, now + offset, idx === 2 ? 1.05 : 0.92);
  });
}

/**
 * 4. Hitungan Mundur (3–2–1): Pip pendek bernada tinggi.
 */
export function playCountdownPip(isFinal = false): void {
  const graph = ensureAudioGraph();
  if (!graph) return;
  const { ctx, out } = graph;
  const now = ctx.currentTime + 0.005;
  const freq = isFinal ? 1760 : 1320;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  g.gain.setValueAtTime(0.001, now);
  g.gain.linearRampToValueAtTime(0.42, now + 0.006);
  g.gain.exponentialRampToValueAtTime(0.001, now + (isFinal ? 0.12 : 0.085));

  osc.connect(g);
  g.connect(out);
  osc.start(now);
  osc.stop(now + (isFinal ? 0.14 : 0.1));
}

/**
 * 5. Alarm 30 Detik Ground Kudo: 2× Peluit Wasit (Pea-Whistle) tajam.
 */
export function playRefereeWhistle(): void {
  const graph = ensureAudioGraph();
  if (!graph) return;
  const { ctx, out } = graph;
  const now = ctx.currentTime + 0.01;

  [0, 0.28].forEach((offset) => {
    const start = now + offset;
    const dur = 0.2;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(32, start);
    lfoGain.gain.setValueAtTime(115, start);
    lfo.connect(lfoGain);

    [2780, 2920].forEach((baseFreq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, start);
      lfoGain.connect(osc.frequency);

      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.34 : 0.22, start + 0.012);
      g.gain.setValueAtTime(idx === 0 ? 0.3 : 0.18, start + dur - 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);

      osc.connect(g);
      g.connect(out);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    });

    const breath = ctx.createBufferSource();
    breath.buffer = getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2850, start);
    bp.Q.setValueAtTime(5.0, start);

    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.001, start);
    bg.gain.linearRampToValueAtTime(0.28, start + 0.015);
    bg.gain.exponentialRampToValueAtTime(0.001, start + dur);

    breath.connect(bp);
    bp.connect(bg);
    bg.connect(out);
    breath.start(start);
    breath.stop(start + dur + 0.02);

    lfo.start(start);
    lfo.stop(start + dur + 0.02);
  });
}

/**
 * 6. Interval Drill (Tengah Ronde): Double-Clap tajam untuk ganti posisi/partner.
 */
export function playIntervalDoubleClap(): void {
  const graph = ensureAudioGraph();
  if (!graph) return;
  const { ctx, out } = graph;
  const now = ctx.currentTime + 0.01;

  [0, 0.14].forEach((offset) => {
    const start = now + offset;
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450, start);
    bp.Q.setValueAtTime(2.0, start);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, start);
    g.gain.linearRampToValueAtTime(0.95, start + 0.003);
    g.gain.exponentialRampToValueAtTime(0.001, start + 0.075);

    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start(start);
    src.stop(start + 0.09);

    strikeWoodClapper(ctx, out, start, 0.55);
  });
}

// Alias kompatibilitas dengan pemanggilan lama
export const playDojoGong = playBoxingBellStart;
export const playWarningBeep = playClapperWarning;
export const playGroundLimitBuzzer = playRefereeWhistle;

// =========================================================================
// CONTEXT-AWARE VOICE ENGINE (AUTO: EN / JA / ID, ENGLISH, ATAU INDONESIA)
// =========================================================================

const JA_PATTERN =
  /\b(osoto|ouchi|ogoshi|o goshi|ippon|seoi|uchi mata|de ashi|barai|tani otoshi|tomoe|mae geri|mawashi|ushiro|yoko geri|hiza|hiji|zutsuki|kime|kuzushi|ukemi|oss|kudo)\b/i;

const EN_PATTERN =
  /\b(jab|cross|hook|uppercut|overhand|slip|roll|parry|block|check|lean back|switch|kick|low|body|high|inside|front|teep|axe|question mark|brazilian|spinning|elbow|knee|clinch|thai|collar|double|single|leg|pipe|ankle|pick|snapdown|go-behind|arm drag|body lock|sprawl|whizzer|overhook|underhook|guard|pass|mount|side control|back|take|armbar|triangle|kimura|americana|guillotine|rnc|rear naked|choke|headlock|headbutt|dirty|boxing|sweep|push off|sit-out|round|fight|rest|seconds|left|finish|time|level change|step-in|catch|belly|control|running)\b/i;

const ID_PATTERN =
  /\b(ronde|mulai|istirahat|detik|lagi|ganti|posisi|selesai|latihan|balas|masuk|dan|ke|dari|dengan|kerja|bagus)\b/i;

function pickVoice(voices: SpeechSynthesisVoice[], lang: 'en-US' | 'ja-JP' | 'id-ID'): SpeechSynthesisVoice | undefined {
  const prefix = lang.slice(0, 2).toLowerCase();
  return (
    voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ??
    (lang === 'ja-JP' ? voices.find((v) => v.lang.toLowerCase().startsWith('en')) : undefined)
  );
}

function detectSegmentLang(segment: string): 'en-US' | 'ja-JP' | 'id-ID' {
  if (JA_PATTERN.test(segment)) return 'ja-JP';
  if (ID_PATTERN.test(segment)) return 'id-ID';
  if (EN_PATTERN.test(segment)) return 'en-US';
  return 'en-US';
}

function normalizeSpokenText(raw: string): string {
  return raw
    .replace(/[–—→]/g, ', ')
    .replace(/\b2x\b/gi, 'two')
    .replace(/\b3x\b/gi, 'three')
    .replace(/\bRNC\b/g, 'Rear Naked Choke')
    .replace(/\bKOB\b/g, 'Knee on Belly')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Mengucapkan kombo/aba-aba latihan sesuai konteks bahasa:
 * - 'auto': pisahkan per segmen (EN untuk striking/wrestling, JA untuk teknik Jepang, ID untuk aba-aba Indonesia)
 * - 'en': seluruh frasa dibaca dengan aksen Inggris natural (en-US)
 * - 'id': seluruh frasa dibaca dengan Bahasa Indonesia (id-ID)
 */
export function speakTrainingText(text: string, accent: VoiceAccentMode = 'auto'): void {
  if (masterVolumePercent <= 0) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const normalized = normalizeSpokenText(text);
    if (!normalized) return;

    const synth = window.speechSynthesis;
    synth.cancel();
    const voices = synth.getVoices();
    const vol = Math.max(0, Math.min(1, masterVolumePercent / 100));

    if (accent === 'en' || accent === 'id') {
      const lang: 'en-US' | 'id-ID' = accent === 'en' ? 'en-US' : 'id-ID';
      const utter = new SpeechSynthesisUtterance(normalized);
      utter.lang = lang;
      utter.rate = accent === 'en' ? 1.02 : 1.05;
      utter.volume = vol;
      const v = pickVoice(voices, lang);
      if (v) utter.voice = v;
      synth.speak(utter);
      return;
    }

    // Mode 'auto': pecah berdasarkan koma agar kombo campuran (mis. "Jab, Cross, Osoto Gari") terdengar tepat
    const parts = normalized
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    parts.forEach((part, idx) => {
      const lang = detectSegmentLang(part);
      const utter = new SpeechSynthesisUtterance(part);
      utter.lang = lang;
      utter.rate = lang === 'ja-JP' ? 0.96 : lang === 'en-US' ? 1.04 : 1.05;
      utter.volume = vol;
      const v = pickVoice(voices, lang);
      if (v) utter.voice = v;
      // sedikit penekanan di awal kombo
      if (idx === 0) utter.pitch = 1.02;
      synth.speak(utter);
    });
  } catch {
    // Abaikan jika browser membatasi TTS
  }
}

/**
 * Aba-aba suara untuk Dojo Round Timer yang menyesuaikan pilihan aksen (Auto / EN / ID).
 */
export function speakTimerCue(
  cue: 'start' | 'warning' | 'rest' | 'done' | 'switch' | 'ground30',
  accent: VoiceAccentMode = 'auto',
  payload?: { round?: number; sec?: number }
): void {
  const useEn = accent === 'en';
  const round = payload?.round ?? 1;
  const sec = payload?.sec ?? 10;

  let phrase = '';
  if (cue === 'start') phrase = useEn ? `Round ${round}, Fight!` : `Ronde ${round}, Mulai!`;
  else if (cue === 'warning') phrase = useEn ? `${sec} seconds left!` : `${sec} detik lagi!`;
  else if (cue === 'rest') phrase = useEn ? 'Rest!' : 'Istirahat!';
  else if (cue === 'done') phrase = useEn ? 'Time! Great work, Oss!' : 'Latihan selesai, Oss!';
  else if (cue === 'switch') phrase = useEn ? 'Switch position!' : 'Ganti posisi!';
  else if (cue === 'ground30') phrase = useEn ? 'Thirty seconds! Stand up!' : '30 detik selesai!';

  speakTrainingText(phrase, accent === 'auto' ? 'id' : accent);
}

/**
 * Voice Callout lama (kompatibel) — menggunakan Bahasa Indonesia.
 */
export function speakCallout(text: string): void {
  speakTrainingText(text, 'id');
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

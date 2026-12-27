let sharedCtx: AudioContext | null = null;
let masterGainNode: GainNode | null = null;
let compressorNode: DynamicsCompressorNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let masterVolumePercent = 120; // 0 - 150 (%)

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
    compressorNode = sharedCtx.createDynamicsCompressor();

    // Limiter / Compressor agar speaker HP tetap lantang tanpa clipping pecah
    compressorNode.threshold.setValueAtTime(-14, sharedCtx.currentTime);
    compressorNode.knee.setValueAtTime(12, sharedCtx.currentTime);
    compressorNode.ratio.setValueAtTime(10, sharedCtx.currentTime);
    compressorNode.attack.setValueAtTime(0.002, sharedCtx.currentTime);
    compressorNode.release.setValueAtTime(0.14, sharedCtx.currentTime);

    masterGainNode.gain.setValueAtTime(
      Math.max(0, Math.min(1.5, masterVolumePercent / 100)),
      sharedCtx.currentTime
    );

    masterGainNode.connect(compressorNode);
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
  const clamped = Math.max(0, Math.min(150, Number.isFinite(percent) ? percent : 100));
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
  // Resonansi kayu dari bandpass noise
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

  // Tubuh "knock" cepat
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

    // Hembusan udara peluit agar terasa realistis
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

    // Tambahan wood crack halus agar tajam di speaker kecil
    strikeWoodClapper(ctx, out, start, 0.55);
  });
}

// Alias kompatibilitas dengan pemanggilan lama
export const playDojoGong = playBoxingBellStart;
export const playWarningBeep = playClapperWarning;
export const playGroundLimitBuzzer = playRefereeWhistle;

/**
 * Voice Callout Timer (Bahasa Indonesia) melalui Web Speech API.
 * Menghormati slider master volume (diam jika 0%).
 */
export function speakCallout(text: string): void {
  if (masterVolumePercent <= 0) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'id-ID';
    utter.rate = 1.05;
    utter.volume = Math.max(0, Math.min(1, masterVolumePercent / 100));
    const voices = window.speechSynthesis.getVoices();
    const idVoice = voices.find((v) => v.lang.toLowerCase().startsWith('id'));
    if (idVoice) utter.voice = idVoice;
    window.speechSynthesis.speak(utter);
  } catch {
    // Abaikan jika browser membatasi TTS
  }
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

import { SOPRANO_OPEN_MIDI } from '../data/chords';

let sharedCtx: AudioContext | null = null;

export function getAudioContext(): AudioContext {
  if (!sharedCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume();
  }
  return sharedCtx;
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Sintetiza una cuerda pulsada de ukelele con armónicos cálidos y decaimiento natural
 */
export function playUkuleleNote(midi: number, duration = 1.4, volume = 0.28, delaySec = 0): void {
  const ctx = getAudioContext();
  const now = ctx.currentTime + delaySec;
  const freq = midiToFreq(midi);

  // Mezcla de oscilador triangular (cuerpo) + seno (fundamental) + armónico suave
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, now);

  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, now);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(freq * 6, 4200), now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.5, 400), now + duration * 0.7);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(volume * 0.35, now + 0.14);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  const osc2Gain = ctx.createGain();
  osc2Gain.gain.setValueAtTime(0.22, now);

  osc1.connect(filter);
  osc2.connect(osc2Gain);
  osc2Gain.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + duration + 0.05);
  osc2.stop(now + duration + 0.05);
}

export function playStringFret(stringIdx: number, fret: number, delaySec = 0): void {
  if (fret < 0) return;
  const baseMidi = SOPRANO_OPEN_MIDI[stringIdx];
  playUkuleleNote(baseMidi + fret, 1.3, 0.26, delaySec);
}

export function playChordStrum(
  frets: [number, number, number, number],
  direction: 'D' | 'U' = 'D'
): void {
  const order = direction === 'D' ? [0, 1, 2, 3] : [3, 2, 1, 0];
  order.forEach((stringIdx, idx) => {
    const fret = frets[stringIdx];
    if (fret >= 0) {
      playStringFret(stringIdx, fret, idx * 0.032);
    }
  });
}

export function playChuckSound(): void {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const bufferSize = Math.floor(ctx.sampleRate * 0.055);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1100, now);
  filter.Q.setValueAtTime(1.2, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.32, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.055);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}

export function playMetronomeClick(accent = false): void {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(accent ? 1200 : 820, now);

  gain.gain.setValueAtTime(accent ? 0.28 : 0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.05);
}

export function playSuccessChime(): void {
  playUkuleleNote(72, 0.35, 0.2, 0); // C5
  playUkuleleNote(76, 0.45, 0.22, 0.08); // E5
  playUkuleleNote(79, 0.65, 0.24, 0.16); // G5
}

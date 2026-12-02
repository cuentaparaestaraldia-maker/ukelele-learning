import { SOPRANO_OPEN_FREQS, STRING_NAMES } from '../data/chords';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

export interface PitchResult {
  frequency: number;
  clarity: number;
  midi: number;
  noteName: string;
  octave: number;
  cents: number;
}

export function computeRms(buffer: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < buffer.length; i++) {
    sum += buffer[i] * buffer[i];
  }
  return Math.sqrt(sum / buffer.length);
}

/**
 * Detección de pitch por autocorrelación normalizada (estilo McLeod Pitch Method simplificado).
 * Optimizado para el rango del ukelele soprano (~220 Hz a ~1100 Hz).
 */
export function detectPitch(
  buffer: Float32Array,
  sampleRate: number,
  minRms = 0.012
): PitchResult | null {
  const rms = computeRms(buffer);
  if (rms < minRms) return null;

  const size = buffer.length;
  // Rango de frecuencias del ukelele soprano: ~200 Hz (por debajo de C4=261.6) a ~1200 Hz
  const minLag = Math.floor(sampleRate / 1200);
  const maxLag = Math.min(Math.floor(sampleRate / 200), Math.floor(size / 2));

  if (maxLag <= minLag) return null;

  const nsdf = new Float32Array(maxLag + 1);
  let bestLag = -1;
  let bestCorr = 0;

  for (let lag = minLag; lag <= maxLag; lag++) {
    let acf = 0;
    let divisor = 0;
    const limit = size - lag;
    for (let i = 0; i < limit; i++) {
      const a = buffer[i];
      const b = buffer[i + lag];
      acf += a * b;
      divisor += a * a + b * b;
    }
    const val = divisor > 0 ? (2 * acf) / divisor : 0;
    nsdf[lag] = val;
  }

  // Buscar el primer pico significativo después de cruzar por cero o el máximo global > 0.8
  let maxGlobal = 0;
  for (let lag = minLag; lag <= maxLag; lag++) {
    if (nsdf[lag] > maxGlobal) maxGlobal = nsdf[lag];
  }

  if (maxGlobal < 0.72) return null;

  const threshold = maxGlobal * 0.9;
  for (let lag = minLag + 1; lag < maxLag; lag++) {
    if (nsdf[lag] >= threshold && nsdf[lag] >= nsdf[lag - 1] && nsdf[lag] >= nsdf[lag + 1]) {
      bestLag = lag;
      bestCorr = nsdf[lag];
      break;
    }
  }

  if (bestLag === -1) return null;

  // Interpolación parabólica para precisión sub-muestra
  const y1 = nsdf[bestLag - 1];
  const y2 = nsdf[bestLag];
  const y3 = nsdf[bestLag + 1];
  const denom = 2 * (2 * y2 - y1 - y3);
  const shift = denom !== 0 ? (y3 - y1) / denom : 0;
  const refinedLag = bestLag + shift;

  const frequency = sampleRate / refinedLag;
  if (frequency < 190 || frequency > 1300) return null;

  const info = frequencyToNoteInfo(frequency);
  return {
    frequency,
    clarity: bestCorr,
    ...info,
  };
}

export function frequencyToNoteInfo(frequency: number): {
  midi: number;
  noteName: string;
  octave: number;
  cents: number;
} {
  const midiFloat = 69 + 12 * Math.log2(frequency / 440);
  const midi = Math.round(midiFloat);
  const cents = Math.round((midiFloat - midi) * 100);
  const noteIdx = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return {
    midi,
    noteName: NOTE_NAMES[noteIdx],
    octave,
    cents,
  };
}

export function closestSopranoString(frequency: number): {
  stringIndex: number;
  stringName: string;
  targetFreq: number;
  cents: number;
} {
  let bestIdx = 0;
  let bestCents = Infinity;

  SOPRANO_OPEN_FREQS.forEach((target, idx) => {
    const cents = Math.round(1200 * Math.log2(frequency / target));
    if (Math.abs(cents) < Math.abs(bestCents)) {
      bestCents = cents;
      bestIdx = idx;
    }
  });

  return {
    stringIndex: bestIdx,
    stringName: STRING_NAMES[bestIdx],
    targetFreq: SOPRANO_OPEN_FREQS[bestIdx],
    cents: bestCents,
  };
}

const NOTE_TO_PITCH_CLASS: Record<string, number> = {
  C: 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  F: 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
};

/**
 * Calcula un vector Chroma de 12 semitonos a partir de magnitudes FFT (Uint8Array o Float32Array)
 * y devuelve la similitud coseno [0..1] frente a las notas esperadas de un acorde.
 */
export function matchChordChroma(
  fftMagnitudes: Uint8Array,
  sampleRate: number,
  fftSize: number,
  expectedNotes: string[]
): number {
  const chroma = new Float32Array(12);
  const binHz = sampleRate / fftSize;

  // Analizar entre 230 Hz y 1500 Hz (rango fundamental + primeros armónicos del ukelele)
  const minBin = Math.max(1, Math.floor(230 / binHz));
  const maxBin = Math.min(fftMagnitudes.length - 1, Math.ceil(1500 / binHz));

  let totalEnergy = 0;
  for (let bin = minBin; bin <= maxBin; bin++) {
    const mag = fftMagnitudes[bin];
    if (mag < 25) continue; // puerta de ruido
    const freq = bin * binHz;
    const midi = Math.round(69 + 12 * Math.log2(freq / 440));
    const pc = ((midi % 12) + 12) % 12;
    const weight = (mag / 255) ** 2;
    chroma[pc] += weight;
    totalEnergy += weight;
  }

  if (totalEnergy < 0.05) return 0;

  const target = new Float32Array(12);
  expectedNotes.forEach((n) => {
    const pc = NOTE_TO_PITCH_CLASS[n];
    if (pc !== undefined) target[pc] = 1;
  });

  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < 12; i++) {
    dot += chroma[i] * target[i];
    normA += chroma[i] * chroma[i];
    normB += target[i] * target[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

import { describe, expect, it } from 'vitest';
import {
  closestSopranoString,
  detectPitch,
  frequencyToNoteInfo,
} from '../pitchDetection';

function generateSineWave(freq: number, sampleRate = 44100, length = 4096): Float32Array {
  const buf = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    buf[i] = 0.5 * Math.sin((2 * Math.PI * freq * i) / sampleRate);
  }
  return buf;
}

describe('pitchDetection para ukelele soprano', () => {
  it('detecta correctamente las 4 cuerdas al aire (G4, C4, E4, A4)', () => {
    const cases = [
      { freq: 392.0, note: 'G', octave: 4, stringIdx: 0 },
      { freq: 261.63, note: 'C', octave: 4, stringIdx: 1 },
      { freq: 329.63, note: 'E', octave: 4, stringIdx: 2 },
      { freq: 440.0, note: 'A', octave: 4, stringIdx: 3 },
    ];

    for (const c of cases) {
      const buf = generateSineWave(c.freq);
      const res = detectPitch(buf, 44100);
      expect(res).not.toBeNull();
      expect(res!.noteName).toBe(c.note);
      expect(res!.octave).toBe(c.octave);
      expect(Math.abs(res!.cents)).toBeLessThanOrEqual(2);

      const closest = closestSopranoString(res!.frequency);
      expect(closest.stringIndex).toBe(c.stringIdx);
      expect(Math.abs(closest.cents)).toBeLessThanOrEqual(2);
    }
  });

  it('devuelve null ante silencio', () => {
    const silence = new Float32Array(4096);
    expect(detectPitch(silence, 44100)).toBeNull();
  });

  it('convierte frecuencia a nota MIDI correctamente', () => {
    const info = frequencyToNoteInfo(440);
    expect(info.midi).toBe(69);
    expect(info.noteName).toBe('A');
    expect(info.octave).toBe(4);
    expect(info.cents).toBe(0);
  });
});

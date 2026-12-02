import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Mic, MicOff, Play, Square, Volume2, X } from 'lucide-react';
import { STRUM_PATTERNS } from '../data/strumming';
import { CHORD_MAP, RIGHT_FINGER_INFO } from '../data/chords';
import { playChordStrum, playChuckSound, playMetronomeClick } from '../audio/synth';
import { useMicrophone } from '../hooks/useMicrophone';
import { computeRms } from '../audio/pitchDetection';

interface StrummingViewProps {
  initialPatternId?: string;
  onEarnXp: (xp: number) => void;
}

export const StrummingView: React.FC<StrummingViewProps> = ({
  initialPatternId,
  onEarnXp,
}) => {
  const [selectedId, setSelectedId] = useState(initialPatternId || 'island-strum');
  const pattern = STRUM_PATTERNS.find((p) => p.id === selectedId) ?? STRUM_PATTERNS[2];

  const [bpm, setBpm] = useState(pattern.defaultBpm);
  const [previewChord, setPreviewChord] = useState<'C' | 'Am' | 'F' | 'G'>('C');
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBeatIdx, setActiveBeatIdx] = useState(-1);
  const [playAudioStrum, setPlayAudioStrum] = useState(true);

  // Micrófono para medir timing (onset detection)
  const { isListening, error, start, stop, getAnalyser } = useMicrophone();
  const [timingFeedback, setTimingFeedback] = useState<{
    label: string;
    color: string;
  } | null>(null);
  const [combo, setCombo] = useState(0);

  const lastBeatTimeRef = useRef<number>(0);
  const stepDurationMsRef = useRef<number>(300);
  const prevRmsRef = useRef<number>(0);
  const lastOnsetRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (initialPatternId) setSelectedId(initialPatternId);
  }, [initialPatternId]);

  useEffect(() => {
    setBpm(pattern.defaultBpm);
    setIsPlaying(false);
    setActiveBeatIdx(-1);
  }, [pattern]);

  useEffect(() => {
    if (!isPlaying) {
      setActiveBeatIdx(-1);
      return;
    }

    // Cada beat tiene 2 corcheas (1, y)
    const eighthMs = (60 / bpm / 2) * 1000;
    stepDurationMsRef.current = eighthMs;
    let idx = 0;

    const triggerStep = (stepIdx: number) => {
      const b = pattern.beats[stepIdx];
      lastBeatTimeRef.current = performance.now();
      setActiveBeatIdx(stepIdx);

      // Clic suave en tiempos fuertes (pares: 1, 2, 3, 4)
      if (stepIdx % 2 === 0) {
        playMetronomeClick(stepIdx === 0);
      }

      if (playAudioStrum) {
        const chord = CHORD_MAP[previewChord];
        if (b.direction === 'D') playChordStrum(chord.frets, 'D');
        else if (b.direction === 'U') playChordStrum(chord.frets, 'U');
        else if (b.direction === 'X') playChuckSound();
      }
    };

    triggerStep(0);
    const id = window.setInterval(() => {
      idx = (idx + 1) % pattern.beats.length;
      triggerStep(idx);
    }, eighthMs);

    return () => window.clearInterval(id);
  }, [isPlaying, bpm, pattern, previewChord, playAudioStrum]);

  // Detección de onsets (golpes de rasgueo) cuando el micrófono está activo
  useEffect(() => {
    if (!isListening) return;

    const tick = () => {
      const mic = getAnalyser();
      if (mic) {
        mic.analyser.getFloatTimeDomainData(mic.timeDomain);
        const rms = computeRms(mic.timeDomain);
        const now = performance.now();

        if (rms > 0.045 && rms > prevRmsRef.current * 1.7 && now - lastOnsetRef.current > 140) {
          lastOnsetRef.current = now;
          if (isPlaying) {
            const diff = now - lastBeatTimeRef.current;
            const halfStep = stepDurationMsRef.current / 2;
            const normDiff = diff > halfStep ? diff - stepDurationMsRef.current : diff;

            if (Math.abs(normDiff) <= 85) {
              setTimingFeedback({ label: '¡Perfecto!', color: 'text-emerald-600 bg-emerald-100' });
              setCombo((c) => {
                const next = c + 1;
                if (next % 8 === 0) onEarnXp(15);
                return next;
              });
            } else if (normDiff < 0) {
              setTimingFeedback({ label: 'Un poco pronto', color: 'text-amber-700 bg-amber-100' });
              setCombo(0);
            } else {
              setTimingFeedback({ label: 'Un poco tarde', color: 'text-orange-700 bg-orange-100' });
              setCombo(0);
            }
          }
        }
        prevRmsRef.current = rms * 0.6 + prevRmsRef.current * 0.4;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isListening, isPlaying, getAnalyser, onEarnXp]);

  const activeBeat = activeBeatIdx >= 0 ? pattern.beats[activeBeatIdx] : null;

  return (
    <div className="space-y-6 pb-8">
      {/* Selector de patrones */}
      <div className="flex flex-wrap gap-2">
        {STRUM_PATTERNS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedId(p.id)}
            className={`rounded-2xl border px-4 py-2.5 text-left transition ${
              p.id === pattern.id
                ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-200'
                : 'border-stone-200 bg-white hover:border-amber-300'
            }`}
          >
            <div className="text-xs font-extrabold text-stone-900">{p.name}</div>
            <div className="text-[11px] font-mono text-amber-700 font-bold mt-0.5">
              {p.nickname}
            </div>
          </button>
        ))}
      </div>

      {/* Panel principal del rasgueo */}
      <section className="rounded-3xl bg-white border border-stone-200 p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Compás {pattern.timeSignature}
              </span>
              <span className="text-xs font-bold text-stone-500">
                Dificultad {'★'.repeat(pattern.difficulty)}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-stone-900 mt-1">{pattern.name}</h1>
            <p className="text-sm text-stone-600 mt-1 max-w-2xl">{pattern.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={isListening ? stop : start}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                isListening
                  ? 'bg-rose-500 text-white'
                  : 'bg-stone-100 text-stone-800 border border-stone-200 hover:bg-stone-200'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              {isListening ? 'Parar Mic' : 'Medir Ritmo (Mic)'}
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-extrabold text-white shadow-sm transition ${
                isPlaying ? 'bg-stone-900 hover:bg-stone-800' : 'bg-amber-500 hover:bg-amber-600'
              }`}
            >
              {isPlaying ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? 'Detener' : 'Practicar'}
            </button>
          </div>
        </div>

        {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}

        {/* Guía explícita de dedos de mano derecha */}
        <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4">
          <div className="text-xs font-extrabold text-sky-900 uppercase tracking-wider mb-1">
            ¿Qué dedos usar en la mano derecha?
          </div>
          <p className="text-xs sm:text-sm text-sky-950">{pattern.handPositionTip}</p>
          <div className="flex flex-wrap gap-2 mt-3">
            {(['P', 'I_uñas', 'I_yema', 'Palma'] as const).map((key) => {
              const info = RIGHT_FINGER_INFO[key];
              return (
                <div
                  key={key}
                  className="inline-flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-sky-200 text-xs"
                >
                  <span
                    className={`px-1.5 py-0.5 rounded font-mono font-bold text-[11px] ${info.bgClass} ${info.textClass}`}
                  >
                    {info.short}
                  </span>
                  <span className="font-semibold text-stone-700">{info.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Carril visual de flechas + dedo por cada pulso */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
          {pattern.beats.map((b, idx) => {
            const isCurrent = idx === activeBeatIdx;
            const fInfo = RIGHT_FINGER_INFO[b.finger];
            const isRest = b.direction === '-';

            return (
              <div
                key={idx}
                className={`rounded-2xl border p-3 flex flex-col items-center justify-between transition-all ${
                  isCurrent
                    ? 'border-amber-500 bg-amber-50 scale-105 shadow-md ring-2 ring-amber-300'
                    : isRest
                      ? 'border-dashed border-stone-300 bg-stone-50/50 opacity-70'
                      : 'border-stone-200 bg-white'
                }`}
              >
                <span className="text-xs font-mono font-bold text-stone-400">{b.count}</span>

                <div className="my-2">
                  {b.direction === 'D' && (
                    <ArrowDown
                      className={`w-8 h-8 ${isCurrent ? 'text-amber-600' : 'text-stone-800'}`}
                      strokeWidth={2.75}
                    />
                  )}
                  {b.direction === 'U' && (
                    <ArrowUp
                      className={`w-8 h-8 ${isCurrent ? 'text-teal-600' : 'text-teal-700'}`}
                      strokeWidth={2.75}
                    />
                  )}
                  {b.direction === 'X' && (
                    <X
                      className={`w-8 h-8 ${isCurrent ? 'text-rose-600' : 'text-stone-800'}`}
                      strokeWidth={3}
                    />
                  )}
                  {b.direction === '-' && (
                    <span className="inline-block w-8 h-8 leading-8 text-center text-stone-400 font-bold text-xl">
                      ·
                    </span>
                  )}
                </div>

                {/* Badge del dedo a usar */}
                <span
                  className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-bold ${
                    isRest ? 'bg-stone-200 text-stone-500' : `${fInfo.bgClass} ${fInfo.textClass}`
                  }`}
                >
                  {isRest ? 'aire' : fInfo.short}
                </span>
              </div>
            );
          })}
        </div>

        {/* Explicación en vivo del golpe actual + feedback de micrófono */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-stone-900 text-white px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase tracking-wider text-stone-400 font-bold">
              Movimiento actual:
            </span>
            <span className="text-sm font-bold text-amber-300">
              {activeBeat ? activeBeat.fingerNote : 'Pulsa "Practicar" para seguir el ritmo'}
            </span>
          </div>

          {isListening && (
            <div className="flex items-center gap-3">
              {timingFeedback && (
                <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${timingFeedback.color}`}>
                  {timingFeedback.label}
                </span>
              )}
              <span className="text-xs font-mono font-bold text-teal-300">
                Combo: {combo}x
              </span>
            </div>
          )}
        </div>

        {/* Controles de velocidad y acorde de muestra */}
        <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-stone-100">
          <div>
            <div className="flex justify-between text-xs font-bold text-stone-700 mb-1.5">
              <span>Velocidad: {bpm} BPM</span>
              <div className="flex gap-1.5">
                {[0.6, 0.8, 1].map((mult) => (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => setBpm(Math.round(pattern.defaultBpm * mult))}
                    className="px-2 py-0.5 rounded bg-stone-100 hover:bg-stone-200 text-stone-700 font-mono"
                  >
                    {mult}x
                  </button>
                ))}
              </div>
            </div>
            <input
              type="range"
              min={50}
              max={145}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-stone-600 mr-1">Acorde:</span>
              {(['C', 'Am', 'F', 'G'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setPreviewChord(c)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
                    previewChord === c
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPlayAudioStrum((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                playAudioStrum
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-stone-50 border-stone-200 text-stone-500'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              {playAudioStrum ? 'Sonido ON' : 'Solo Clic'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

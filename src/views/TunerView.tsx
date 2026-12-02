import React, { useEffect, useRef, useState } from 'react';
import { Check, Lock, Mic, MicOff, Play, Square, Volume2 } from 'lucide-react';
import { useMicrophone } from '../hooks/useMicrophone';
import { closestSopranoString, detectPitch } from '../audio/pitchDetection';
import { playMetronomeClick, playStringFret, playSuccessChime } from '../audio/synth';
import { SOPRANO_OPEN_FREQS, STRING_FULL_NAMES, STRING_NAMES } from '../data/chords';

interface TunerViewProps {
  onEarnXp: (xp: number) => void;
}

export const TunerView: React.FC<TunerViewProps> = ({ onEarnXp }) => {
  const { isListening, error, start, stop, getAnalyser } = useMicrophone();
  const [lockedString, setLockedString] = useState<number | null>(null);
  const [detected, setDetected] = useState<{
    freq: number;
    note: string;
    cents: number;
    stringIdx: number;
  } | null>(null);
  const [tunedStrings, setTunedStrings] = useState<boolean[]>([false, false, false, false]);
  const rafRef = useRef<number | null>(null);
  const stableFramesRef = useRef<number>(0);

  // Metrónomo
  const [bpm, setBpm] = useState(85);
  const [metroRunning, setMetroRunning] = useState(false);
  const [beat, setBeat] = useState(0);
  const [beatsPerBar, setBeatsPerBar] = useState<4 | 3>(4);

  useEffect(() => {
    if (!isListening) {
      setDetected(null);
      return;
    }

    const tick = () => {
      const mic = getAnalyser();
      if (mic) {
        mic.analyser.getFloatTimeDomainData(mic.timeDomain);
        const pitch = detectPitch(mic.timeDomain, mic.sampleRate);
        if (pitch) {
          let targetIdx: number;
          let cents: number;

          if (lockedString !== null) {
            targetIdx = lockedString;
            cents = Math.round(
              1200 * Math.log2(pitch.frequency / SOPRANO_OPEN_FREQS[lockedString])
            );
          } else {
            const closest = closestSopranoString(pitch.frequency);
            targetIdx = closest.stringIndex;
            cents = closest.cents;
          }

          setDetected({
            freq: pitch.frequency,
            note: `${pitch.noteName}${pitch.octave}`,
            cents,
            stringIdx: targetIdx,
          });

          if (Math.abs(cents) <= 8) {
            stableFramesRef.current += 1;
            if (stableFramesRef.current === 14) {
              setTunedStrings((prev) => {
                if (prev[targetIdx]) return prev;
                const next = [...prev];
                next[targetIdx] = true;
                playSuccessChime();
                onEarnXp(15);
                return next;
              });
            }
          } else {
            stableFramesRef.current = 0;
          }
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isListening, lockedString, getAnalyser, onEarnXp]);

  useEffect(() => {
    if (!metroRunning) {
      setBeat(0);
      return;
    }
    let current = 0;
    const intervalMs = (60 / bpm) * 1000;
    playMetronomeClick(true);
    setBeat(1);

    const id = window.setInterval(() => {
      current = (current + 1) % beatsPerBar;
      playMetronomeClick(current === 0);
      setBeat(current + 1);
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [metroRunning, bpm, beatsPerBar]);

  const clampedCents = detected ? Math.max(-50, Math.min(50, detected.cents)) : 0;
  const inTune = detected !== null && Math.abs(detected.cents) <= 8;
  const needleLeftPct = 50 + clampedCents;

  return (
    <div className="grid lg:grid-cols-3 gap-6 pb-8">
      {/* Afinador principal */}
      <section className="lg:col-span-2 rounded-3xl bg-white border border-stone-200 p-5 sm:p-7 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900">
              Afinador Soprano (G - C - E - A)
            </h1>
            <p className="text-xs sm:text-sm text-stone-500">
              Toca una cuerda al aire. Si el indicador está a la izquierda, tensa; si está a la derecha, afloja.
            </p>
          </div>
          <button
            type="button"
            onClick={isListening ? stop : start}
            className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition shadow-sm ${
              isListening
                ? 'bg-rose-500 text-white hover:bg-rose-600'
                : 'bg-amber-500 text-white hover:bg-amber-600'
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {isListening ? 'Detener Micrófono' : 'Activar Micrófono'}
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}

        {/* Medidor visual */}
        <div className="rounded-2xl bg-stone-900 text-white p-6 mb-6">
          <div className="flex items-center justify-between text-xs text-stone-400 font-mono mb-4">
            <span>♭ Grave (Tensa)</span>
            <span className={inTune ? 'text-emerald-400 font-bold text-sm' : 'text-stone-300'}>
              {detected
                ? inTune
                  ? '¡AFINADO!'
                  : detected.cents < 0
                    ? `Falta tensión (${detected.cents} cents)`
                    : `Demasiado tensa (+${detected.cents} cents)`
                : isListening
                  ? 'Escuchando... toca una cuerda'
                  : 'Pulsa "Activar Micrófono" o toca las clavijas abajo'}
            </span>
            <span>Agudo (Afloja) ♯</span>
          </div>

          {/* Barra de aguja */}
          <div className="relative h-12 rounded-xl bg-stone-800 border border-stone-700 overflow-hidden flex items-center">
            <div className="absolute left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 bg-emerald-500/40" />
            <div className="absolute left-1/2 top-0 bottom-0 w-12 -translate-x-1/2 bg-emerald-500/10" />
            {detected && (
              <div
                className={`absolute top-1.5 bottom-1.5 w-3 -translate-x-1/2 rounded-full transition-all duration-100 ${
                  inTune ? 'bg-emerald-400 shadow-[0_0_16px_#34d399]' : 'bg-amber-400'
                }`}
                style={{ left: `${needleLeftPct}%` }}
              />
            )}
          </div>

          <div className="mt-5 flex items-center justify-center gap-8">
            <div className="text-center">
              <div className="text-xs text-stone-400 uppercase tracking-wider">Cuerda</div>
              <div
                className={`text-4xl font-extrabold font-mono mt-0.5 ${
                  inTune ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {detected ? STRING_NAMES[detected.stringIdx] : '--'}
              </div>
            </div>
            <div className="h-10 w-px bg-stone-700" />
            <div className="text-center">
              <div className="text-xs text-stone-400 uppercase tracking-wider">Nota</div>
              <div className="text-2xl font-bold font-mono mt-1">
                {detected ? detected.note : '--'}
              </div>
            </div>
            <div className="h-10 w-px bg-stone-700" />
            <div className="text-center">
              <div className="text-xs text-stone-400 uppercase tracking-wider">Frecuencia</div>
              <div className="text-2xl font-bold font-mono mt-1">
                {detected ? `${detected.freq.toFixed(1)} Hz` : '-- Hz'}
              </div>
            </div>
          </div>
        </div>

        {/* Clavijero interactivo */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-stone-800">
              Clavijas de referencia (toca para oír o bloquear cuerda)
            </h2>
            {lockedString !== null && (
              <button
                type="button"
                onClick={() => setLockedString(null)}
                className="text-xs font-bold text-amber-600 hover:underline"
              >
                Desbloquear modo automático
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {STRING_NAMES.map((name, idx) => {
              const isLocked = lockedString === idx;
              const isTuned = tunedStrings[idx];
              return (
                <div
                  key={name}
                  className={`rounded-2xl border p-3.5 transition ${
                    isLocked
                      ? 'border-amber-500 bg-amber-50'
                      : isTuned
                        ? 'border-emerald-300 bg-emerald-50/50'
                        : 'border-stone-200 bg-stone-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-lg font-extrabold text-stone-900">{name}</span>
                    {isTuned && (
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500 text-white">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-stone-500 font-medium mb-3">
                    {STRING_FULL_NAMES[idx]} · {SOPRANO_OPEN_FREQS[idx]} Hz
                  </p>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => playStringFret(idx, 0)}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-white border border-stone-200 py-1.5 text-xs font-bold text-stone-700 hover:bg-amber-100 hover:border-amber-300 transition"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Oír
                    </button>
                    <button
                      type="button"
                      onClick={() => setLockedString(isLocked ? null : idx)}
                      title="Bloquear esta cuerda en el afinador"
                      className={`px-2.5 rounded-lg border text-xs font-bold transition ${
                        isLocked
                          ? 'bg-amber-500 border-amber-600 text-white'
                          : 'bg-white border-stone-200 text-stone-500 hover:bg-stone-100'
                      }`}
                    >
                      <Lock className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Metrónomo integrado */}
      <section className="rounded-3xl bg-white border border-stone-200 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-stone-900">Metrónomo</h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Mantén el pulso estable mientras practicas cambios o rasgueos.
          </p>

          <div className="my-6 text-center">
            <div className="text-5xl font-extrabold font-mono text-stone-900">{bpm}</div>
            <div className="text-xs font-bold uppercase tracking-wider text-stone-400 mt-1">
              BPM (Pulsaciones por minuto)
            </div>
          </div>

          <input
            type="range"
            min={45}
            max={180}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] font-mono text-stone-400 mt-1 mb-5">
            <span>45 (Lento)</span>
            <span>100 (Medio)</span>
            <span>180 (Rápido)</span>
          </div>

          {/* Compás */}
          <div className="flex items-center justify-between bg-stone-50 rounded-xl p-2.5 border border-stone-200 mb-5">
            <span className="text-xs font-bold text-stone-700">Compás</span>
            <div className="flex gap-1.5">
              {([4, 3] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBeatsPerBar(b)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    beatsPerBar === b
                      ? 'bg-stone-900 text-white'
                      : 'bg-white text-stone-600 border border-stone-200'
                  }`}
                >
                  {b}/4
                </button>
              ))}
            </div>
          </div>

          {/* Indicador visual de pulso */}
          <div className="flex justify-center gap-3 mb-6">
            {Array.from({ length: beatsPerBar }).map((_, idx) => {
              const active = beat === idx + 1;
              return (
                <div
                  key={idx}
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-mono font-bold text-sm transition-all ${
                    active
                      ? idx === 0
                        ? 'bg-amber-500 text-white scale-115 shadow-md'
                        : 'bg-teal-500 text-white scale-110'
                      : 'bg-stone-100 text-stone-400 border border-stone-200'
                  }`}
                >
                  {idx + 1}
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMetroRunning((v) => !v)}
          className={`w-full inline-flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold transition shadow-sm ${
            metroRunning
              ? 'bg-stone-900 text-white hover:bg-stone-800'
              : 'bg-teal-600 text-white hover:bg-teal-700'
          }`}
        >
          {metroRunning ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {metroRunning ? 'Parar Metrónomo' : 'Iniciar Metrónomo'}
        </button>
      </section>
    </div>
  );
};

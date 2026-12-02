import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Hand,
  Mic,
  MicOff,
  RotateCcw,
  Timer,
  Trophy,
  Volume2,
} from 'lucide-react';
import { CHORDS, CHORD_MAP, LEFT_FINGER_INFO } from '../data/chords';
import type { ChordDefinition, UserProgress } from '../types/music';
import { ChordDiagram } from '../components/ChordDiagram';
import { useMicrophone } from '../hooks/useMicrophone';
import { matchChordChroma } from '../audio/pitchDetection';
import { playChordStrum, playSuccessChime } from '../audio/synth';

interface ChordsViewProps {
  progress: UserProgress;
  initialChordId?: string;
  onMasterChord: (chordId: string) => void;
  onRecordChangeScore: (pairKey: string, score: number) => void;
  onToggleLeftHanded: () => void;
}

const CHANGE_PAIRS: [string, string][] = [
  ['C', 'Am'],
  ['C', 'F'],
  ['Am', 'F'],
  ['F', 'G'],
  ['C', 'G'],
  ['C', 'G7'],
];

export const ChordsView: React.FC<ChordsViewProps> = ({
  progress,
  initialChordId,
  onMasterChord,
  onRecordChangeScore,
  onToggleLeftHanded,
}) => {
  const [selectedId, setSelectedId] = useState<string>(initialChordId || 'C');
  const [category, setCategory] = useState<'todos' | ChordDefinition['category']>('todos');
  const [mode, setMode] = useState<'aprender' | 'cambios'>('aprender');

  // Micrófono para validar acorde
  const { isListening, error, start, stop, getAnalyser } = useMicrophone();
  const [matchScore, setMatchScore] = useState(0);
  const [chordDetected, setChordDetected] = useState(false);
  const rafRef = useRef<number | null>(null);
  const hitFramesRef = useRef(0);

  // Juego de cambios en 60s
  const [pairIdx, setPairIdx] = useState(0);
  const [gameRunning, setGameRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [changeCount, setChangeCount] = useState(0);
  const [activeSide, setActiveSide] = useState<0 | 1>(0);

  useEffect(() => {
    if (initialChordId && CHORD_MAP[initialChordId]) {
      setSelectedId(initialChordId);
      setMode('aprender');
    }
  }, [initialChordId]);

  const selectedChord = CHORD_MAP[selectedId] ?? CHORDS[0];

  const filteredChords =
    category === 'todos' ? CHORDS : CHORDS.filter((c) => c.category === category);

  useEffect(() => {
    setChordDetected(false);
    setMatchScore(0);
    hitFramesRef.current = 0;
  }, [selectedId]);

  useEffect(() => {
    if (!isListening || mode !== 'aprender') {
      setMatchScore(0);
      return;
    }

    const tick = () => {
      const mic = getAnalyser();
      if (mic) {
        mic.analyser.getByteFrequencyData(mic.freqData);
        const score = matchChordChroma(
          mic.freqData,
          mic.sampleRate,
          mic.analyser.fftSize,
          selectedChord.notes
        );
        const pct = Math.round(score * 100);
        setMatchScore(pct);

        if (score >= 0.72) {
          hitFramesRef.current += 1;
          if (hitFramesRef.current === 10 && !chordDetected) {
            setChordDetected(true);
            playSuccessChime();
            onMasterChord(selectedChord.id);
          }
        } else {
          hitFramesRef.current = Math.max(0, hitFramesRef.current - 1);
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isListening, mode, selectedChord, chordDetected, getAnalyser, onMasterChord]);

  // Temporizador del juego de cambios
  useEffect(() => {
    if (!gameRunning) return;
    if (timeLeft <= 0) {
      setGameRunning(false);
      const [a, b] = CHANGE_PAIRS[pairIdx];
      onRecordChangeScore(`${a}-${b}`, changeCount);
      playSuccessChime();
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [gameRunning, timeLeft, pairIdx, changeCount, onRecordChangeScore]);

  const startChangeGame = () => {
    setChangeCount(0);
    setTimeLeft(60);
    setActiveSide(0);
    setGameRunning(true);
  };

  const currentPair = CHANGE_PAIRS[pairIdx];
  const pairKey = `${currentPair[0]}-${currentPair[1]}`;
  const bestScore = progress.bestChordChangeScore[pairKey] ?? 0;

  return (
    <div className="space-y-5 pb-8">
      {/* Cabecera y selector de modo */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl bg-stone-200/70 p-1">
          <button
            type="button"
            onClick={() => setMode('aprender')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
              mode === 'aprender' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
            }`}
          >
            Diccionario y Práctica
          </button>
          <button
            type="button"
            onClick={() => {
              stop();
              setMode('cambios');
            }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition inline-flex items-center gap-1.5 ${
              mode === 'cambios' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
            }`}
          >
            <Timer className="w-4 h-4 text-amber-600" />
            Reto Cambios 60s
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleLeftHanded}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold border transition ${
            progress.leftHanded
              ? 'bg-stone-900 text-white border-stone-900'
              : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
          }`}
        >
          <Hand className="w-4 h-4" />
          {progress.leftHanded ? 'Modo Zurdo: ON' : 'Modo Zurdo: OFF'}
        </button>
      </div>

      {/* Guía rápida de colores de dedos de mano izquierda */}
      <div className="rounded-2xl bg-white border border-stone-200 px-4 py-3 flex flex-wrap items-center gap-3 shadow-xs">
        <span className="text-xs font-extrabold text-stone-700 uppercase tracking-wider">
          Dedos Mano Izquierda:
        </span>
        {([1, 2, 3, 4] as const).map((num) => {
          const info = LEFT_FINGER_INFO[num];
          return (
            <div key={num} className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700">
              <span
                className={`w-5 h-5 rounded-full inline-flex items-center justify-center font-bold ${info.bgClass} ${info.textClass}`}
              >
                {num}
              </span>
              {info.name}
            </div>
          );
        })}
      </div>

      {mode === 'aprender' ? (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Selector de acordes */}
          <div className="lg:col-span-5 rounded-3xl bg-white border border-stone-200 p-5 shadow-sm">
            <div className="flex flex-wrap gap-1.5 mb-4">
              {(
                [
                  ['todos', 'Todos'],
                  ['basico', 'Básicos'],
                  ['menor', 'Menores'],
                  ['septima', '7ª'],
                  ['intermedio', 'Intermedio'],
                ] as const
              ).map(([cat, label]) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                    category === cat
                      ? 'bg-amber-500 text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-2.5">
              {filteredChords.map((chord) => {
                const isSelected = chord.id === selectedChord.id;
                const mastered = progress.masteredChords.includes(chord.id);
                return (
                  <button
                    key={chord.id}
                    type="button"
                    onClick={() => setSelectedId(chord.id)}
                    className={`relative rounded-2xl border p-3 text-left transition ${
                      isSelected
                        ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-200'
                        : 'border-stone-200 bg-stone-50/50 hover:border-amber-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-extrabold text-stone-900">{chord.name}</span>
                      {mastered && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    </div>
                    <div className="text-[11px] text-stone-500 truncate">{chord.fullName}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detalle del acorde + validación por micrófono */}
          <div className="lg:col-span-7 rounded-3xl bg-white border border-stone-200 p-5 sm:p-7 shadow-sm">
            <div className="grid sm:grid-cols-2 gap-6 items-start">
              <div className="flex flex-col items-center">
                <ChordDiagram
                  chord={selectedChord}
                  leftHanded={progress.leftHanded}
                  size="lg"
                  showFingerLegend
                  interactiveStrings
                />
                <p className="text-[11px] text-stone-400 mt-2 text-center">
                  Consejo: haz clic en cualquier cuerda del diagrama para oír esa nota suelta.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                    Acorde {selectedChord.category}
                  </span>
                  <h2 className="text-2xl font-extrabold text-stone-900 mt-0.5">
                    {selectedChord.name} — {selectedChord.fullName}
                  </h2>
                </div>

                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
                  <div className="text-xs font-extrabold text-amber-900 mb-1">
                    ¿Cómo colocar los dedos?
                  </div>
                  <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                    {selectedChord.tip}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => playChordStrum(selectedChord.frets)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-stone-900 text-white py-3 text-sm font-bold hover:bg-stone-800 transition"
                >
                  <Volume2 className="w-4 h-4" />
                  Escuchar cómo suena {selectedChord.name}
                </button>

                {/* Validación con micrófono */}
                <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-stone-800">
                      Pruébalo con tu ukelele
                    </span>
                    <button
                      type="button"
                      onClick={isListening ? stop : start}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                        isListening
                          ? 'bg-rose-500 text-white'
                          : 'bg-teal-600 text-white hover:bg-teal-700'
                      }`}
                    >
                      {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                      {isListening ? 'Parar' : 'Activar Mic'}
                    </button>
                  </div>

                  {error && <p className="text-xs text-rose-600">{error}</p>}

                  {isListening && (
                    <div>
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span className="text-stone-600">Similitud con {selectedChord.name}</span>
                        <span className="font-mono font-bold text-teal-700">{matchScore}%</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-stone-200 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-100 ${
                            matchScore >= 72 ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                          style={{ width: `${matchScore}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {chordDetected ? (
                    <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs bg-emerald-100 px-3 py-2 rounded-xl">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ¡Acorde {selectedChord.name} detectado! (+30 XP)
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setChordDetected(true);
                        playSuccessChime();
                        onMasterChord(selectedChord.id);
                      }}
                      className="w-full rounded-xl border border-stone-300 bg-white py-2 text-xs font-bold text-stone-700 hover:bg-stone-100 transition"
                    >
                      ¡Ya me sale limpio! (Marcar dominado)
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Juego: Cambios de Acorde en 60 segundos */
        <div className="rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-extrabold text-stone-900">
                Reto de Cambios Rápidos (60 segundos)
              </h2>
              <p className="text-xs sm:text-sm text-stone-500">
                Alterna entre los dos acordes lo más limpio y rápido que puedas. Meta principiante: 20+ cambios.
              </p>
            </div>
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2">
              <Trophy className="w-5 h-5 text-amber-600" />
              <div className="text-xs">
                <div className="text-amber-800 font-semibold">Récord ({pairKey})</div>
                <div className="text-base font-extrabold text-amber-950">{bestScore} cambios</div>
              </div>
            </div>
          </div>

          {/* Selector de pareja de acordes */}
          <div className="flex flex-wrap gap-2 mb-6">
            {CHANGE_PAIRS.map(([a, b], idx) => (
              <button
                key={`${a}-${b}`}
                type="button"
                disabled={gameRunning}
                onClick={() => setPairIdx(idx)}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                  pairIdx === idx
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200 disabled:opacity-50'
                }`}
              >
                {a} ↔ {b}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-6 items-center max-w-2xl mx-auto mb-6">
            {currentPair.map((cId, idx) => (
              <div
                key={cId}
                className={`rounded-3xl p-4 border-2 transition flex flex-col items-center ${
                  gameRunning && activeSide === idx
                    ? 'border-amber-500 bg-amber-50/70 scale-[1.02] shadow-md'
                    : 'border-stone-200 bg-stone-50/40'
                }`}
              >
                <ChordDiagram
                  chord={CHORD_MAP[cId]}
                  leftHanded={progress.leftHanded}
                  size="md"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-8">
              <div className="text-center">
                <div className="text-xs font-bold uppercase text-stone-400">Tiempo</div>
                <div className="text-4xl font-extrabold font-mono text-stone-900">{timeLeft}s</div>
              </div>
              <div className="text-center">
                <div className="text-xs font-bold uppercase text-stone-400">Cambios</div>
                <div className="text-4xl font-extrabold font-mono text-amber-600">{changeCount}</div>
              </div>
            </div>

            {!gameRunning ? (
              <button
                type="button"
                onClick={startChangeGame}
                className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-8 py-3.5 text-sm font-extrabold text-white hover:bg-amber-600 shadow-md transition"
              >
                <RotateCcw className="w-4 h-4" />
                {timeLeft === 0 ? 'Jugar otra vez' : 'Empezar 60 segundos'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setChangeCount((c) => c + 1);
                  setActiveSide((s) => (s === 0 ? 1 : 0));
                  const nextChord = CHORD_MAP[currentPair[activeSide === 0 ? 1 : 0]];
                  playChordStrum(nextChord.frets);
                }}
                className="rounded-2xl bg-teal-600 px-10 py-4 text-base font-extrabold text-white hover:bg-teal-700 active:scale-95 shadow-lg transition"
              >
                ¡Cambiado! Toca para contar (+1)
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

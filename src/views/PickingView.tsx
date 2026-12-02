import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Mic, MicOff, Play, Square } from 'lucide-react';
import { PICKING_EXERCISES } from '../data/picking';
import { LEFT_FINGER_INFO, RIGHT_FINGER_INFO, SOPRANO_OPEN_MIDI } from '../data/chords';
import { playStringFret, playSuccessChime } from '../audio/synth';
import { useMicrophone } from '../hooks/useMicrophone';
import { detectPitch } from '../audio/pitchDetection';

interface PickingViewProps {
  initialExerciseId?: string;
  onEarnXp: (xp: number) => void;
}

// En tablatura estándar: 1ª cuerda (A, índice 3) arriba -> 4ª cuerda (G, índice 0) abajo
const TAB_STRING_ORDER = [3, 2, 1, 0] as const;
const TAB_LABELS = ['A (1ª)', 'E (2ª)', 'C (3ª)', 'G (4ª)'] as const;

export const PickingView: React.FC<PickingViewProps> = ({
  initialExerciseId,
  onEarnXp,
}) => {
  const [selectedId, setSelectedId] = useState(initialExerciseId || PICKING_EXERCISES[0].id);
  const exercise =
    PICKING_EXERCISES.find((e) => e.id === selectedId) ?? PICKING_EXERCISES[0];

  const [bpm, setBpm] = useState(exercise.bpm);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);

  // Modo práctica guiada nota a nota con micrófono
  const { isListening, error, start, stop, getAnalyser } = useMicrophone();
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [completedRun, setCompletedRun] = useState(false);
  const rafRef = useRef<number | null>(null);
  const lastMatchRef = useRef<number>(0);

  useEffect(() => {
    if (initialExerciseId) setSelectedId(initialExerciseId);
  }, [initialExerciseId]);

  useEffect(() => {
    setBpm(exercise.bpm);
    setIsPlaying(false);
    setActiveStep(-1);
    setPracticeIdx(0);
    setCompletedRun(false);
  }, [exercise]);

  // Reproducción automática de la tablatura
  useEffect(() => {
    if (!isPlaying) {
      setActiveStep(-1);
      return;
    }

    const stepMs = (60 / bpm / exercise.stepsPerBeat) * 1000;
    let step = 0;

    const runStep = (s: number) => {
      setActiveStep(s);
      const notesAtStep = exercise.notes.filter((n) => n.step === s);
      notesAtStep.forEach((n) => playStringFret(n.string, n.fret));
    };

    runStep(0);
    const id = window.setInterval(() => {
      step = (step + 1) % exercise.totalSteps;
      runStep(step);
    }, stepMs);

    return () => window.clearInterval(id);
  }, [isPlaying, bpm, exercise]);

  // Detección de nota en modo micrófono
  useEffect(() => {
    if (!isListening || completedRun) return;
    const targetNote = exercise.notes[practiceIdx];
    if (!targetNote) return;

    const targetMidi = SOPRANO_OPEN_MIDI[targetNote.string] + targetNote.fret;

    const tick = () => {
      const mic = getAnalyser();
      if (mic) {
        mic.analyser.getFloatTimeDomainData(mic.timeDomain);
        const pitch = detectPitch(mic.timeDomain, mic.sampleRate);
        const now = performance.now();
        if (pitch && pitch.midi === targetMidi && now - lastMatchRef.current > 240) {
          lastMatchRef.current = now;
          if (practiceIdx + 1 >= exercise.notes.length) {
            setCompletedRun(true);
            playSuccessChime();
            onEarnXp(40);
          } else {
            setPracticeIdx((i) => i + 1);
          }
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isListening, completedRun, exercise, practiceIdx, getAnalyser, onEarnXp]);

  const currentNoteToDisplay =
    activeStep >= 0
      ? exercise.notes.find((n) => n.step === activeStep)
      : isListening
        ? exercise.notes[practiceIdx]
        : exercise.notes[0];

  return (
    <div className="space-y-6 pb-8">
      {/* Selector de ejercicios */}
      <div className="flex flex-wrap gap-2">
        {PICKING_EXERCISES.map((ex) => (
          <button
            key={ex.id}
            type="button"
            onClick={() => setSelectedId(ex.id)}
            className={`rounded-2xl border px-4 py-2.5 text-left transition ${
              ex.id === exercise.id
                ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-200'
                : 'border-stone-200 bg-white hover:border-amber-300'
            }`}
          >
            <div className="text-xs font-extrabold text-stone-900">{ex.title}</div>
            <div className="text-[11px] text-stone-500 mt-0.5">{ex.subtitle}</div>
          </button>
        ))}
      </div>

      {/* Panel principal */}
      <section className="rounded-3xl bg-white border border-stone-200 p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">
              {exercise.type === 'arpegio' ? 'Arpegio P-I-M-A' : 'Melodía Punteada'}
            </span>
            <h1 className="text-2xl font-extrabold text-stone-900 mt-1">{exercise.title}</h1>
            <p className="text-sm text-stone-600">{exercise.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setPracticeIdx(0);
                setCompletedRun(false);
                isListening ? stop() : start();
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                isListening
                  ? 'bg-rose-500 text-white'
                  : 'bg-teal-600 text-white hover:bg-teal-700'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              {isListening ? 'Parar Práctica Mic' : 'Tocar Nota a Nota (Mic)'}
            </button>

            <button
              type="button"
              onClick={() => {
                stop();
                setIsPlaying((v) => !v);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold text-white transition ${
                isPlaying ? 'bg-stone-900' : 'bg-amber-500 hover:bg-amber-600'
              }`}
            >
              {isPlaying ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? 'Parar Demo' : 'Oír Demo'}
            </button>
          </div>
        </div>

        {error && <p className="text-xs text-rose-600">{error}</p>}

        {/* Guía de dedos mano derecha P-I-M-A + mano izquierda */}
        <div className="rounded-2xl bg-violet-50 border border-violet-200 p-4 space-y-3">
          <div className="text-xs font-extrabold text-violet-950 uppercase tracking-wider">
            Guía de Dedos (Mano Derecha P-I-M-A e Izquierda 1-4)
          </div>
          <p className="text-xs sm:text-sm text-violet-950">{exercise.handGuide}</p>
          <div className="flex flex-wrap gap-2">
            {(['P', 'I', 'M', 'A'] as const).map((rf) => {
              const info = RIGHT_FINGER_INFO[rf];
              return (
                <div
                  key={rf}
                  className="inline-flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-violet-200 text-xs"
                >
                  <span
                    className={`w-5 h-5 rounded-full inline-flex items-center justify-center font-mono font-bold text-[11px] ${info.bgClass} ${info.textClass}`}
                  >
                    {info.short}
                  </span>
                  <span className="font-semibold text-stone-700">{info.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detalle claro de la nota actual */}
        {currentNoteToDisplay && (
          <div className="rounded-2xl bg-stone-900 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
              <span className="text-stone-400 font-bold uppercase text-xs">Nota actual:</span>
              <span className="font-mono font-bold text-amber-300">
                Cuerda {['G (4ª)', 'C (3ª)', 'E (2ª)', 'A (1ª)'][currentNoteToDisplay.string]} ·
                Traste {currentNoteToDisplay.fret}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 font-bold">
                Izquierda:{' '}
                {currentNoteToDisplay.leftFinger === 0
                  ? 'Al aire (0)'
                  : `Dedo ${currentNoteToDisplay.leftFinger} (${LEFT_FINGER_INFO[currentNoteToDisplay.leftFinger].name})`}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 font-bold">
                Derecha: {RIGHT_FINGER_INFO[currentNoteToDisplay.rightFinger].label}
              </span>
            </div>
            {completedRun && (
              <span className="inline-flex items-center gap-1.5 text-emerald-400 font-extrabold text-xs">
                <CheckCircle2 className="w-4 h-4" /> ¡Ejercicio completado! (+40 XP)
              </span>
            )}
          </div>
        )}

        {/* Tablatura visual con dedos */}
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[680px] rounded-2xl border border-stone-200 bg-stone-50 p-4">
            {TAB_STRING_ORDER.map((sIdx, rowIdx) => (
              <div key={sIdx} className="relative flex items-center h-14">
                <div className="w-16 shrink-0 font-mono text-xs font-extrabold text-stone-600">
                  {TAB_LABELS[rowIdx]}
                </div>
                <div className="relative flex-1 flex items-center">
                  {/* Línea de la cuerda */}
                  <div className="absolute left-0 right-0 h-[2px] bg-stone-300" />

                  <div
                    className="relative z-10 grid w-full gap-1"
                    style={{
                      gridTemplateColumns: `repeat(${exercise.totalSteps}, minmax(0, 1fr))`,
                    }}
                  >
                    {Array.from({ length: exercise.totalSteps }).map((_, stepIdx) => {
                      const note = exercise.notes.find(
                        (n) => n.step === stepIdx && n.string === sIdx
                      );
                      const isDemoActive = activeStep === stepIdx;
                      const isMicTarget =
                        isListening &&
                        !completedRun &&
                        exercise.notes[practiceIdx]?.step === stepIdx &&
                        exercise.notes[practiceIdx]?.string === sIdx;

                      if (!note) {
                        return (
                          <div key={stepIdx} className="flex items-center justify-center h-10">
                            {rowIdx === 0 && (
                              <span className="text-[10px] font-mono text-stone-300">
                                {exercise.notes.find((n) => n.step === stepIdx)?.chordHint ?? ''}
                              </span>
                            )}
                          </div>
                        );
                      }

                      const lfInfo = LEFT_FINGER_INFO[note.leftFinger];
                      const rfInfo = RIGHT_FINGER_INFO[note.rightFinger];

                      return (
                        <button
                          key={stepIdx}
                          type="button"
                          onClick={() => playStringFret(note.string, note.fret)}
                          title={`Traste ${note.fret} · Mano Izq: ${lfInfo.name} · Mano Der: ${rfInfo.label}`}
                          className={`relative flex flex-col items-center justify-center rounded-xl py-1 px-0.5 transition ${
                            isDemoActive || isMicTarget
                              ? 'scale-115 ring-2 ring-amber-400 bg-amber-100 shadow-md z-20'
                              : 'hover:scale-105'
                          }`}
                        >
                          {note.chordHint && (
                            <span className="absolute -top-4 text-[10px] font-extrabold text-amber-700">
                              {note.chordHint}
                            </span>
                          )}
                          {/* Círculo con número de traste (color del dedo izquierdo) */}
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-xs font-extrabold shadow-xs ${
                              note.leftFinger === 0
                                ? 'bg-stone-700 text-white'
                                : `${lfInfo.bgClass} ${lfInfo.textClass}`
                            }`}
                          >
                            {note.fret}
                          </span>
                          {/* Dedo mano derecha debajo */}
                          <span
                            className={`mt-0.5 px-1 rounded text-[9px] font-mono font-bold ${rfInfo.bgClass} ${rfInfo.textClass}`}
                          >
                            {rfInfo.short}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-stone-400 mt-2">
            Círculo grande = número de traste (el color indica el dedo de la mano izquierda; gris = al aire).
            Etiqueta inferior = dedo de la mano derecha (P, I, M, A). Haz clic en cualquier nota para oírla.
          </p>
        </div>

        {/* Control de velocidad */}
        <div className="flex items-center gap-4 pt-2 border-t border-stone-100">
          <span className="text-xs font-bold text-stone-700 whitespace-nowrap">
            Velocidad: {bpm} BPM
          </span>
          <input
            type="range"
            min={45}
            max={130}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            className="w-full max-w-xs accent-amber-500 cursor-pointer"
          />
        </div>
      </section>
    </div>
  );
};

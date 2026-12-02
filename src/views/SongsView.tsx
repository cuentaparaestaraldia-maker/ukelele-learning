import React, { useEffect, useMemo, useState } from 'react';
import {
  Music2,
  Play,
  Plus,
  Repeat,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { SONGS } from '../data/songs';
import { CHORD_MAP } from '../data/chords';
import { STRUM_MAP } from '../data/strumming';
import type { Song, UserProgress } from '../types/music';
import { ChordDiagram } from '../components/ChordDiagram';
import { playChordStrum, playMetronomeClick } from '../audio/synth';

interface SongsViewProps {
  progress: UserProgress;
  initialSongId?: string;
  onAddCustomSong: (song: Song) => void;
  onEarnXp: (xp: number) => void;
}

const SEMITONE_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

function transposeChordName(chordName: string, semitones: number): string {
  if (semitones === 0) return chordName;
  const match = chordName.match(/^([A-G][#b]?)(.*)$/);
  if (!match) return chordName;
  const [, root, suffix] = match;
  const normRoot = root === 'Db' ? 'C#' : root === 'D#' ? 'Eb' : root === 'Gb' ? 'F#' : root === 'G#' ? 'Ab' : root === 'A#' ? 'Bb' : root;
  const idx = SEMITONE_NAMES.indexOf(normRoot);
  if (idx === -1) return chordName;
  const nextIdx = ((idx + semitones) % 12 + 12) % 12;
  return `${SEMITONE_NAMES[nextIdx]}${suffix}`;
}

function parseChordPro(title: string, rawText: string): Song {
  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const chordSet = new Set<string>();
  const parsedLines: Song['lines'] = [];

  lines.forEach((line) => {
    const regex = /\[([^\]]+)\]([^[]*)/g;
    const chunks: { chord: string; beats: number; lyric?: string }[] = [];
    let match: RegExpExecArray | null;
    while ((match = regex.exec(line)) !== null) {
      const c = match[1].trim();
      const lyric = match[2].trim();
      chordSet.add(c);
      chunks.push({ chord: c, beats: 4, lyric: lyric || undefined });
    }
    if (chunks.length > 0) {
      parsedLines.push({ chords: chunks });
    }
  });

  return {
    id: `custom-${Date.now()}`,
    title: title || 'Mi Canción',
    artist: 'Importada (ChordPro)',
    isPublicDomain: true,
    difficulty: 1,
    bpm: 90,
    timeSignature: '4/4',
    strumPatternId: 'island-strum',
    strumSummary: 'Island Strum: D - D U - U D U',
    chordsUsed: Array.from(chordSet),
    tip: 'Canción importada por ti. Ajusta el BPM a tu ritmo.',
    lines: parsedLines.length
      ? parsedLines
      : [{ chords: [{ chord: 'C', beats: 4, lyric: rawText }] }],
  };
}

export const SongsView: React.FC<SongsViewProps> = ({
  progress,
  initialSongId,
  onAddCustomSong,
  onEarnXp,
}) => {
  const allSongs = useMemo(() => [...progress.customSongs, ...SONGS], [progress.customSongs]);
  const [selectedId, setSelectedId] = useState(initialSongId || SONGS[0].id);
  const song = allSongs.find((s) => s.id === selectedId) ?? allSongs[0];

  const [bpm, setBpm] = useState(song.bpm);
  const [transpose, setTranspose] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loopSectionIdx, setLoopSectionIdx] = useState<number | null>(null);
  const [activePos, setActivePos] = useState<{
    lineIdx: number;
    chordIdx: number;
    beatInChord: number;
  } | null>(null);

  // Modal ChordPro
  const [showImporter, setShowImporter] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customBody, setCustomBody] = useState(
    '[C]Cumpleaños [G7]feliz, te deseamos a [C]ti'
  );

  useEffect(() => {
    if (initialSongId) setSelectedId(initialSongId);
  }, [initialSongId]);

  useEffect(() => {
    setBpm(song.bpm);
    setTranspose(0);
    setIsPlaying(false);
    setActivePos(null);
    setLoopSectionIdx(null);
  }, [song]);

  // Aplanar secuencia de acordes para reproducción sincronizada
  const flatTimeline = useMemo(() => {
    const items: { lineIdx: number; chordIdx: number; chord: string; beats: number }[] = [];
    song.lines.forEach((line, lIdx) => {
      if (loopSectionIdx !== null && lIdx !== loopSectionIdx) return;
      line.chords.forEach((c, cIdx) => {
        items.push({
          lineIdx: lIdx,
          chordIdx: cIdx,
          chord: transposeChordName(c.chord, transpose),
          beats: c.beats,
        });
      });
    });
    return items;
  }, [song, loopSectionIdx, transpose]);

  useEffect(() => {
    if (!isPlaying || flatTimeline.length === 0) {
      setActivePos(null);
      return;
    }

    const beatMs = (60 / bpm) * 1000;
    let itemIdx = 0;
    let beatInChord = 1;

    const playCurrent = () => {
      const item = flatTimeline[itemIdx];
      setActivePos({
        lineIdx: item.lineIdx,
        chordIdx: item.chordIdx,
        beatInChord,
      });
      playMetronomeClick(beatInChord === 1);
      if (beatInChord === 1 && CHORD_MAP[item.chord]) {
        playChordStrum(CHORD_MAP[item.chord].frets, 'D');
      }
    };

    playCurrent();
    const id = window.setInterval(() => {
      const current = flatTimeline[itemIdx];
      if (beatInChord < current.beats) {
        beatInChord += 1;
      } else {
        beatInChord = 1;
        itemIdx = (itemIdx + 1) % flatTimeline.length;
        if (itemIdx === 0) onEarnXp(25);
      }
      playCurrent();
    }, beatMs);

    return () => window.clearInterval(id);
  }, [isPlaying, bpm, flatTimeline, onEarnXp]);

  const transposedChordsUsed = useMemo(
    () => song.chordsUsed.map((c) => transposeChordName(c, transpose)),
    [song.chordsUsed, transpose]
  );

  const strumPattern = STRUM_MAP[song.strumPatternId];

  return (
    <div className="grid lg:grid-cols-12 gap-6 pb-8">
      {/* Lista de canciones */}
      <aside className="lg:col-span-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-stone-900 flex items-center gap-2">
            <Music2 className="w-5 h-5 text-amber-600" />
            All-Time Anthems
          </h2>
          <button
            type="button"
            onClick={() => setShowImporter(true)}
            className="inline-flex items-center gap-1 rounded-xl bg-stone-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-stone-800 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Importar
          </button>
        </div>

        <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
          {allSongs.map((s) => {
            const active = s.id === song.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedId(s.id)}
                className={`w-full text-left rounded-2xl border p-3.5 transition ${
                  active
                    ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-200'
                    : 'border-stone-200 bg-white hover:border-amber-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-extrabold text-sm text-stone-900">{s.title}</div>
                    <div className="text-xs text-stone-500">{s.artist}</div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 shrink-0">
                    {'★'.repeat(s.difficulty)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {s.chordsUsed.map((c) => (
                    <span
                      key={c}
                      className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-100/80 text-amber-900"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Reproductor de la canción */}
      <section className="lg:col-span-8 rounded-3xl bg-white border border-stone-200 p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800">
                {song.timeSignature} · {bpm} BPM
              </span>
              {song.isPublicDomain && (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  Letra completa
                </span>
              )}
            </div>
            <h1 className="text-2xl font-extrabold text-stone-900 mt-1">{song.title}</h1>
            <p className="text-xs sm:text-sm text-stone-500">{song.artist}</p>
          </div>

          <button
            type="button"
            onClick={() => setIsPlaying((v) => !v)}
            className={`inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-extrabold text-white shadow-sm transition ${
              isPlaying ? 'bg-stone-900 hover:bg-stone-800' : 'bg-amber-500 hover:bg-amber-600'
            }`}
          >
            {isPlaying ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isPlaying ? 'Detener' : 'Tocar con Guía'}
          </button>
        </div>

        {/* Consejo + Rasgueo recomendado */}
        <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-amber-950">
              Rasgueo recomendado: {song.strumSummary}
            </span>
            {strumPattern && (
              <span className="text-[11px] font-mono font-bold text-amber-800 bg-white px-2.5 py-0.5 rounded-full border border-amber-200">
                {strumPattern.nickname}
              </span>
            )}
          </div>
          <p className="text-xs text-amber-900">{song.tip}</p>
        </div>

        {/* Acordes de la canción con dedos */}
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-500 mb-3">
            Acordes de esta canción (con tus dedos 1-4)
          </h3>
          <div className="flex flex-wrap gap-3">
            {transposedChordsUsed.map((cName) => {
              const def = CHORD_MAP[cName];
              if (!def) {
                return (
                  <div
                    key={cName}
                    className="rounded-2xl border border-stone-200 px-4 py-3 text-sm font-extrabold text-stone-700"
                  >
                    {cName}
                  </div>
                );
              }
              return (
                <ChordDiagram
                  key={cName}
                  chord={def}
                  leftHanded={progress.leftHanded}
                  size="sm"
                />
              );
            })}
          </div>
        </div>

        {/* Controles de tempo y transposición */}
        <div className="grid sm:grid-cols-2 gap-4 bg-stone-50 rounded-2xl p-4 border border-stone-200">
          <div>
            <div className="flex justify-between text-xs font-bold text-stone-700 mb-1">
              <span>Velocidad: {bpm} BPM</span>
              <button
                type="button"
                onClick={() => setBpm(song.bpm)}
                className="text-amber-700 hover:underline"
              >
                Original ({song.bpm})
              </button>
            </div>
            <input
              type="range"
              min={50}
              max={150}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-700">Cambiar tono:</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTranspose((t) => Math.max(-4, t - 1))}
                className="w-8 h-8 rounded-lg bg-white border border-stone-300 font-bold text-stone-700 hover:bg-stone-100"
              >
                -
              </button>
              <span className="font-mono text-xs font-extrabold w-12 text-center">
                {transpose > 0 ? `+${transpose}` : transpose} st
              </span>
              <button
                type="button"
                onClick={() => setTranspose((t) => Math.min(4, t + 1))}
                className="w-8 h-8 rounded-lg bg-white border border-stone-300 font-bold text-stone-700 hover:bg-stone-100"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Secciones y bloques de acordes sincronizados */}
        <div className="space-y-4">
          {song.lines.map((line, lIdx) => {
            const isLooped = loopSectionIdx === lIdx;
            return (
              <div
                key={lIdx}
                className={`rounded-2xl border p-4 transition ${
                  isLooped ? 'border-teal-400 bg-teal-50/40' : 'border-stone-200 bg-stone-50/40'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-stone-600">
                    {line.section || `Sección ${lIdx + 1}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLoopSectionIdx(isLooped ? null : lIdx)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                      isLooped
                        ? 'bg-teal-600 text-white'
                        : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    <Repeat className="w-3 h-3" />
                    {isLooped ? 'Bucle activo' : 'Bucle sección'}
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {line.chords.map((c, cIdx) => {
                    const tChord = transposeChordName(c.chord, transpose);
                    const isCurrent =
                      activePos?.lineIdx === lIdx && activePos?.chordIdx === cIdx;
                    return (
                      <button
                        key={cIdx}
                        type="button"
                        onClick={() => CHORD_MAP[tChord] && playChordStrum(CHORD_MAP[tChord].frets)}
                        className={`rounded-2xl border p-3 text-left transition ${
                          isCurrent
                            ? 'border-amber-500 bg-amber-100 ring-2 ring-amber-300 scale-[1.03] shadow-sm'
                            : 'border-stone-200 bg-white hover:border-amber-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-extrabold text-stone-900">{tChord}</span>
                          <span className="text-[11px] font-mono font-bold text-stone-400 flex items-center gap-1">
                            {isCurrent ? (
                              <span className="text-amber-700 font-extrabold">
                                {activePos.beatInChord}/{c.beats}
                              </span>
                            ) : (
                              <>
                                <Volume2 className="w-3 h-3" /> {c.beats}t
                              </>
                            )}
                          </span>
                        </div>
                        {c.lyric && (
                          <p className="text-xs text-stone-600 mt-1 leading-snug">{c.lyric}</p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Modal Importador ChordPro */}
      {showImporter && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-stone-900">
                Importar Canción (Formato ChordPro)
              </h3>
              <button
                type="button"
                onClick={() => setShowImporter(false)}
                className="p-1.5 rounded-full hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-stone-500">
              Escribe o pega la letra poniendo los acordes entre corchetes, por ejemplo:{' '}
              <code className="bg-stone-100 px-1.5 py-0.5 rounded">[C]Hola [G]mundo</code>
            </p>
            <input
              type="text"
              placeholder="Título de la canción"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <textarea
              rows={5}
              value={customBody}
              onChange={(e) => setCustomBody(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowImporter(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const created = parseChordPro(customTitle, customBody);
                  onAddCustomSong(created);
                  setSelectedId(created.id);
                  setShowImporter(false);
                }}
                className="px-5 py-2 rounded-xl text-xs font-extrabold bg-amber-500 text-white hover:bg-amber-600"
              >
                Guardar Canción
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

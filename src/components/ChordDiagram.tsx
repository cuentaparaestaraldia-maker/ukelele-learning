import React from 'react';
import { Volume2 } from 'lucide-react';
import type { ChordDefinition, LeftFinger } from '../types/music';
import { LEFT_FINGER_INFO, STRING_FULL_NAMES, STRING_NAMES } from '../data/chords';
import { playChordStrum, playStringFret } from '../audio/synth';

interface ChordDiagramProps {
  chord: ChordDefinition;
  leftHanded?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showFingerLegend?: boolean;
  showPlayButton?: boolean;
  interactiveStrings?: boolean;
}

export const ChordDiagram: React.FC<ChordDiagramProps> = ({
  chord,
  leftHanded = false,
  size = 'md',
  showFingerLegend = false,
  showPlayButton = true,
  interactiveStrings = false,
}) => {
  const width = size === 'sm' ? 120 : size === 'lg' ? 210 : 164;
  const height = size === 'sm' ? 148 : size === 'lg' ? 250 : 196;
  const padX = size === 'sm' ? 20 : 28;
  const padTop = size === 'sm' ? 28 : 38;
  const padBottom = 20;
  const numFrets = 4;

  const gridW = width - padX * 2;
  const gridH = height - padTop - padBottom;
  const stringStep = gridW / 3;
  const fretStep = gridH / numFrets;

  const nonZeroFrets = chord.frets.filter((f) => f > 0);
  const maxFret = nonZeroFrets.length ? Math.max(...nonZeroFrets) : 0;
  const baseFret = maxFret > 4 ? Math.min(...nonZeroFrets) : 1;

  const getStringX = (sIdx: number) => {
    const visualIdx = leftHanded ? 3 - sIdx : sIdx;
    return padX + visualIdx * stringStep;
  };

  const orderedStrings = leftHanded ? [3, 2, 1, 0] : [0, 1, 2, 3];

  const activeFingers = chord.frets
    .map((fret, sIdx) => ({
      fret,
      sIdx,
      finger: chord.fingers[sIdx],
    }))
    .filter((item) => item.fret > 0 && item.finger > 0);

  return (
    <div className="flex flex-col items-center">
      <div className="relative inline-flex flex-col items-center rounded-2xl bg-white p-3 shadow-sm border border-stone-200/80">
        <div className="flex items-center justify-between w-full mb-1 px-1">
          <div>
            <span className="text-lg font-extrabold text-stone-900">{chord.name}</span>
            {size !== 'sm' && (
              <span className="ml-1.5 text-xs font-medium text-stone-500">{chord.fullName}</span>
            )}
          </div>
          {showPlayButton && (
            <button
              type="button"
              onClick={() => playChordStrum(chord.frets)}
              title={`Escuchar acorde ${chord.name}`}
              className="p-1.5 rounded-full bg-amber-100 text-amber-700 hover:bg-amber-200 active:scale-95 transition"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          )}
        </div>

        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="select-none overflow-visible"
          aria-label={`Diagrama del acorde ${chord.name}`}
        >
          {/* Cejuela superior o número de traste base */}
          {baseFret === 1 ? (
            <rect
              x={padX - 2}
              y={padTop - 4}
              width={gridW + 4}
              height={5}
              rx={2}
              fill="#292524"
            />
          ) : (
            <text
              x={padX - 10}
              y={padTop + fretStep * 0.65}
              textAnchor="end"
              className="fill-stone-600 font-mono text-[11px] font-bold"
            >
              {baseFret}fr
            </text>
          )}

          {/* Líneas de trastes */}
          {Array.from({ length: numFrets + 1 }).map((_, fIdx) => {
            const y = padTop + fIdx * fretStep;
            return (
              <line
                key={`fret-${fIdx}`}
                x1={padX}
                y1={y}
                x2={padX + gridW}
                y2={y}
                stroke="#D6D3D1"
                strokeWidth={fIdx === 0 ? 2 : 1.5}
              />
            );
          })}

          {/* Cuerdas */}
          {[0, 1, 2, 3].map((sIdx) => {
            const x = getStringX(sIdx);
            return (
              <g key={`string-${sIdx}`}>
                <line
                  x1={x}
                  y1={padTop}
                  x2={x}
                  y2={padTop + gridH}
                  stroke="#78716C"
                  strokeWidth={sIdx === 0 ? 2.2 : sIdx === 1 ? 2.4 : 1.8}
                  className={interactiveStrings ? 'cursor-pointer hover:stroke-amber-600' : ''}
                  onClick={() => interactiveStrings && playStringFret(sIdx, chord.frets[sIdx])}
                />
                {/* Nombre de cuerda abajo */}
                <text
                  x={x}
                  y={padTop + gridH + 15}
                  textAnchor="middle"
                  className="fill-stone-500 font-mono text-[10px] font-bold"
                >
                  {STRING_NAMES[sIdx]}
                </text>
              </g>
            );
          })}

          {/* Cejilla / Barré si aplica */}
          {chord.barreFret && (
            <rect
              x={padX - 6}
              y={padTop + (chord.barreFret - baseFret + 0.5) * fretStep - 9}
              width={gridW + 12}
              height={18}
              rx={9}
              fill={LEFT_FINGER_INFO[1].color}
              opacity={0.25}
            />
          )}

          {/* Indicadores de cuerda al aire (O), muteada (X) y puntos de dedos */}
          {orderedStrings.map((sIdx) => {
            const fret = chord.frets[sIdx];
            const finger = chord.fingers[sIdx] as LeftFinger;
            const x = getStringX(sIdx);

            if (fret === 0) {
              return (
                <circle
                  key={`open-${sIdx}`}
                  cx={x}
                  cy={padTop - 14}
                  r={size === 'sm' ? 4 : 5}
                  fill="none"
                  stroke="#78716C"
                  strokeWidth={1.8}
                />
              );
            }

            if (fret < 0) {
              return (
                <text
                  key={`muted-${sIdx}`}
                  x={x}
                  y={padTop - 10}
                  textAnchor="middle"
                  className="fill-rose-500 font-bold text-xs"
                >
                  ×
                </text>
              );
            }

            const relFret = fret - baseFret + 1;
            const y = padTop + (relFret - 0.5) * fretStep;
            const fInfo = LEFT_FINGER_INFO[finger];
            const radius = size === 'sm' ? 9 : size === 'lg' ? 14 : 11;

            return (
              <g
                key={`dot-${sIdx}`}
                className={interactiveStrings ? 'cursor-pointer' : ''}
                onClick={() => interactiveStrings && playStringFret(sIdx, fret)}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={radius}
                  fill={fInfo.color}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                />
                {finger > 0 && (
                  <text
                    x={x}
                    y={y + (size === 'sm' ? 3.5 : 4.5)}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    className={`font-bold ${size === 'sm' ? 'text-[10px]' : size === 'lg' ? 'text-sm' : 'text-xs'}`}
                  >
                    {finger}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Leyenda explícita de qué dedo va en cada cuerda */}
      {showFingerLegend && (
        <div className="mt-3 w-full max-w-xs space-y-1.5">
          {activeFingers.length === 0 ? (
            <p className="text-xs text-stone-500 text-center">Todas las cuerdas al aire.</p>
          ) : (
            activeFingers.map(({ sIdx, fret, finger }) => {
              const info = LEFT_FINGER_INFO[finger];
              return (
                <div
                  key={`${sIdx}-${fret}`}
                  className="flex items-center gap-2 text-xs bg-white px-2.5 py-1.5 rounded-lg border border-stone-200"
                >
                  <span
                    className={`inline-flex items-center justify-center w-5 h-5 rounded-full font-bold shrink-0 ${info.bgClass} ${info.textClass}`}
                  >
                    {finger}
                  </span>
                  <span className="font-semibold text-stone-800">
                    Dedo {info.name}
                  </span>
                  <span className="text-stone-500 ml-auto font-mono">
                    {STRING_FULL_NAMES[sIdx]} · T{fret}
                  </span>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

import type { StrumPattern } from '../types/music';

export const STRUM_PATTERNS: StrumPattern[] = [
  {
    id: 'down-4',
    name: 'Solo Bajadas (Pulso Básico)',
    nickname: 'D - D - D - D',
    difficulty: 1,
    timeSignature: '4/4',
    defaultBpm: 80,
    description:
      'El punto de partida ideal. Marca cada tiempo del compás con una bajada limpia para interiorizar el ritmo antes de complicar la mano.',
    handPositionTip:
      'Relaja la muñeca. Baja usando la yema del Pulgar (P) para un sonido cálido o la uña del Índice (I) para un sonido brillante.',
    usedInSongs: ['Amazing Grace', 'Cielito Lindo (inicio)'],
    beats: [
      { direction: 'D', count: '1', finger: 'P', fingerNote: 'Baja con Pulgar (P)', accent: true },
      { direction: '-', count: 'y', finger: 'P', fingerNote: 'Sube la mano sin tocar' },
      { direction: 'D', count: '2', finger: 'P', fingerNote: 'Baja con Pulgar (P)' },
      { direction: '-', count: 'y', finger: 'P', fingerNote: 'Sube la mano sin tocar' },
      { direction: 'D', count: '3', finger: 'P', fingerNote: 'Baja con Pulgar (P)', accent: true },
      { direction: '-', count: 'y', finger: 'P', fingerNote: 'Sube la mano sin tocar' },
      { direction: 'D', count: '4', finger: 'P', fingerNote: 'Baja con Pulgar (P)' },
      { direction: '-', count: 'y', finger: 'P', fingerNote: 'Sube la mano sin tocar' },
    ],
  },
  {
    id: 'down-up-basic',
    name: 'Bajada y Subida Continua',
    nickname: 'D U D U D U D U',
    difficulty: 1,
    timeSignature: '4/4',
    defaultBpm: 85,
    description:
      'El movimiento de péndulo: tu mano nunca se detiene, baja en los números (1, 2, 3, 4) y sube en las "y".',
    handPositionTip:
      'Usa el dedo Índice (I): baja rozando con la parte trasera de la uña y sube suavemente con la yema.',
    usedInSongs: ['La Bamba', 'Three Little Birds'],
    beats: [
      { direction: 'D', count: '1', finger: 'I_uñas', fingerNote: 'Baja con uña del Índice', accent: true },
      { direction: 'U', count: 'y', finger: 'I_yema', fingerNote: 'Sube con yema del Índice' },
      { direction: 'D', count: '2', finger: 'I_uñas', fingerNote: 'Baja con uña del Índice' },
      { direction: 'U', count: 'y', finger: 'I_yema', fingerNote: 'Sube con yema del Índice' },
      { direction: 'D', count: '3', finger: 'I_uñas', fingerNote: 'Baja con uña del Índice', accent: true },
      { direction: 'U', count: 'y', finger: 'I_yema', fingerNote: 'Sube con yema del Índice' },
      { direction: 'D', count: '4', finger: 'I_uñas', fingerNote: 'Baja con uña del Índice' },
      { direction: 'U', count: 'y', finger: 'I_yema', fingerNote: 'Sube con yema del Índice' },
    ],
  },
  {
    id: 'island-strum',
    name: 'Island Strum (Calipso)',
    nickname: 'D - D U - U D U',
    difficulty: 2,
    timeSignature: '4/4',
    defaultBpm: 95,
    description:
      '¡El rasgueo más famoso del ukelele! Con este único patrón puedes tocar Riptide, I\'m Yours, Over the Rainbow y cientos de himnos.',
    handPositionTip:
      'Mantén el péndulo constante con el Índice (I). En los guiones (-) mueve la mano en el aire sin rozar las cuerdas.',
    usedInSongs: ['Riptide', "I'm Yours", 'Somewhere Over the Rainbow', 'Stand By Me'],
    beats: [
      { direction: 'D', count: '1', finger: 'I_uñas', fingerNote: 'Baja con uña del Índice', accent: true },
      { direction: '-', count: 'y', finger: 'I_yema', fingerNote: 'Sube en el aire (no toques)' },
      { direction: 'D', count: '2', finger: 'I_uñas', fingerNote: 'Baja con uña del Índice' },
      { direction: 'U', count: 'y', finger: 'I_yema', fingerNote: 'Sube con yema del Índice', accent: true },
      { direction: '-', count: '3', finger: 'I_uñas', fingerNote: 'Baja en el aire (no toques)' },
      { direction: 'U', count: 'y', finger: 'I_yema', fingerNote: 'Sube con yema del Índice' },
      { direction: 'D', count: '4', finger: 'I_uñas', fingerNote: 'Baja con uña del Índice' },
      { direction: 'U', count: 'y', finger: 'I_yema', fingerNote: 'Sube con yema del Índice' },
    ],
  },
  {
    id: 'pop-rock',
    name: 'Pop / Rock Clásico',
    nickname: 'D - D U D - D U',
    difficulty: 2,
    timeSignature: '4/4',
    defaultBpm: 90,
    description:
      'Muy estable y enérgico, ideal para baladas pop y rock acústico como Let It Be o Wonderwall.',
    handPositionTip:
      'Baja con uñas del Índice (I) y sube con la yema. Acentúa los tiempos 1 y 3 para darle empuje.',
    usedInSongs: ['Let It Be', 'Wonderwall', 'Hotel California'],
    beats: [
      { direction: 'D', count: '1', finger: 'I_uñas', fingerNote: 'Baja con uña del Índice', accent: true },
      { direction: '-', count: 'y', finger: 'I_yema', fingerNote: 'Sube en el aire' },
      { direction: 'D', count: '2', finger: 'I_uñas', fingerNote: 'Baja con uña del Índice' },
      { direction: 'U', count: 'y', finger: 'I_yema', fingerNote: 'Sube con yema del Índice' },
      { direction: 'D', count: '3', finger: 'I_uñas', fingerNote: 'Baja con uña del Índice', accent: true },
      { direction: '-', count: 'y', finger: 'I_yema', fingerNote: 'Sube en el aire' },
      { direction: 'D', count: '4', finger: 'I_uñas', fingerNote: 'Baja con uña del Índice' },
      { direction: 'U', count: 'y', finger: 'I_yema', fingerNote: 'Sube con yema del Índice' },
    ],
  },
  {
    id: 'waltz-3-4',
    name: 'Vals 3/4 (Balada Lenta)',
    nickname: 'D - D U D U',
    difficulty: 1,
    timeSignature: '3/4',
    defaultBpm: 80,
    description:
      'Compás de 3 tiempos (1-2-3). Perfecto para Hallelujah, Cielito Lindo y canciones tradicionales.',
    handPositionTip:
      'Tiempo 1 más largo y grave con el Pulgar (P) o Índice; tiempos 2 y 3 más ligeros.',
    usedInSongs: ['Hallelujah', 'Cielito Lindo', 'Amazing Grace'],
    beats: [
      { direction: 'D', count: '1', finger: 'P', fingerNote: 'Baja fuerte con Pulgar (P)', accent: true },
      { direction: '-', count: 'y', finger: 'I_yema', fingerNote: 'Sube en el aire' },
      { direction: 'D', count: '2', finger: 'I_uñas', fingerNote: 'Baja suave con uña Índice' },
      { direction: 'U', count: 'y', finger: 'I_yema', fingerNote: 'Sube suave con yema Índice' },
      { direction: 'D', count: '3', finger: 'I_uñas', fingerNote: 'Baja suave con uña Índice' },
      { direction: 'U', count: 'y', finger: 'I_yema', fingerNote: 'Sube suave con yema Índice' },
    ],
  },
  {
    id: 'reggae-chuck',
    name: 'Reggae / Golpe Percusivo (Chuck)',
    nickname: 'D X D U - X D U',
    difficulty: 3,
    timeSignature: '4/4',
    defaultBpm: 88,
    description:
      'Añade un efecto de batería apagando las cuerdas (✕) en los tiempos 2 y 4. ¡Hace que el ukelele suene increíble!',
    handPositionTip:
      'Para el Chuck (✕): rasguea hacia abajo con las uñas del Índice e inmediatamente apoya el borde de la palma sobre las cuerdas para silenciarlas en seco.',
    usedInSongs: ['Three Little Birds', "I'm Yours (versión groove)"],
    beats: [
      { direction: 'D', count: '1', finger: 'I_uñas', fingerNote: 'Baja con uña del Índice' },
      { direction: '-', count: 'y', finger: 'I_yema', fingerNote: 'Sube en el aire' },
      { direction: 'X', count: '2', finger: 'Palma', fingerNote: 'CHUCK: uña + apaga con palma', accent: true },
      { direction: 'U', count: 'y', finger: 'I_yema', fingerNote: 'Sube con yema del Índice' },
      { direction: '-', count: '3', finger: 'I_uñas', fingerNote: 'Baja en el aire' },
      { direction: 'U', count: 'y', finger: 'I_yema', fingerNote: 'Sube con yema del Índice' },
      { direction: 'X', count: '4', finger: 'Palma', fingerNote: 'CHUCK: uña + apaga con palma', accent: true },
      { direction: 'U', count: 'y', finger: 'I_yema', fingerNote: 'Sube con yema del Índice' },
    ],
  },
];

export const STRUM_MAP: Record<string, StrumPattern> = Object.fromEntries(
  STRUM_PATTERNS.map((s) => [s.id, s])
);

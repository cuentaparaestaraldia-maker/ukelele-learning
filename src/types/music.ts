export type StringIndex = 0 | 1 | 2 | 3; // 0=G4, 1=C4, 2=E4, 3=A4

export type LeftFinger = 0 | 1 | 2 | 3 | 4; // 0=Al aire, 1=Índice, 2=Medio, 3=Anular, 4=Meñique
export type RightFinger = 'P' | 'I' | 'M' | 'A' | 'I_uñas' | 'I_yema' | 'Palma';

export interface ChordDefinition {
  id: string;
  name: string;
  fullName: string;
  category: 'basico' | 'intermedio' | 'septima' | 'menor';
  difficulty: 1 | 2 | 3;
  /** Traste por cuerda [G, C, E, A]. 0 = al aire, -1 = muteada */
  frets: [number, number, number, number];
  /** Dedo por cuerda [G, C, E, A]. 0 = al aire */
  fingers: [LeftFinger, LeftFinger, LeftFinger, LeftFinger];
  /** Notas MIDI correspondientes (para ukelele soprano G4-C4-E4-A4) */
  notes: string[];
  /** Consejos claros de colocación de dedos */
  tip: string;
  /** Si tiene cejilla (barré), indicar traste */
  barreFret?: number;
}

export type StrumDirection = 'D' | 'U' | 'X' | '-'; // Down, Up, Chuck/Mute, Rest

export interface StrumBeat {
  direction: StrumDirection;
  /** Subdivisión para mostrar: '1', 'y', '2', 'y', etc. */
  count: string;
  /** Qué dedo de la mano derecha usar */
  finger: RightFinger;
  /** Explicación corta del movimiento */
  fingerNote: string;
  accent?: boolean;
}

export interface StrumPattern {
  id: string;
  name: string;
  nickname: string;
  difficulty: 1 | 2 | 3;
  timeSignature: '4/4' | '3/4';
  defaultBpm: number;
  description: string;
  handPositionTip: string;
  beats: StrumBeat[];
  usedInSongs: string[];
}

export interface TabNote {
  /** Posición en corcheas/semicorcheas (0, 1, 2...) */
  step: number;
  string: StringIndex; // 0=G, 1=C, 2=E, 3=A
  fret: number;
  leftFinger: LeftFinger;
  rightFinger: 'P' | 'I' | 'M' | 'A';
  chordHint?: string;
}

export interface PickingExercise {
  id: string;
  title: string;
  subtitle: string;
  type: 'arpegio' | 'melodia';
  difficulty: 1 | 2 | 3;
  bpm: number;
  totalSteps: number;
  stepsPerBeat: number; // 2 = corcheas, 1 = negras
  handGuide: string;
  notes: TabNote[];
}

export interface SongLine {
  /** Compases o texto con acordes embebidos estilo ChordPro o bloques */
  section?: string;
  chords: {
    chord: string;
    beats: number;
    lyric?: string;
  }[];
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  isPublicDomain: boolean;
  difficulty: 1 | 2 | 3;
  bpm: number;
  timeSignature: '4/4' | '3/4';
  strumPatternId: string;
  strumSummary: string;
  chordsUsed: string[];
  tip: string;
  lines: SongLine[];
}

export interface LearningNode {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  category: 'afinacion' | 'acordes' | 'rasgueos' | 'cambios' | 'punteos' | 'canciones';
  targetTab: AppTab;
  targetItemId?: string;
  xpReward: number;
  description: string;
}

export type AppTab =
  | 'inicio'
  | 'afinador'
  | 'acordes'
  | 'rasgueos'
  | 'punteos'
  | 'canciones'
  | 'oido';

export interface SrsItem {
  id: string;
  type: 'chord' | 'strum';
  nextReviewAt: number; // timestamp
  intervalDays: number;
  ease: number;
  mistakes: number;
}

export interface UserProgress {
  xp: number;
  level: number;
  streakDays: number;
  lastPracticeDate: string; // YYYY-MM-DD
  dailyMinutesGoal: number;
  todayMinutes: number;
  completedNodes: string[];
  masteredChords: string[];
  bestChordChangeScore: Record<string, number>; // e.g. "C-F": 24
  leftHanded: boolean;
  micSensitivity: number; // 0.5 - 2.0
  srs: Record<string, SrsItem>;
  customSongs: Song[];
}

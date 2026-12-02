import type { LearningNode } from '../types/music';

export const LEARNING_PATH: LearningNode[] = [
  {
    id: 'node-1-tune',
    order: 1,
    title: '1. Afina tu Soprano (G-C-E-A)',
    subtitle: 'El primer paso antes de tocar cualquier nota',
    category: 'afinacion',
    targetTab: 'afinador',
    xpReward: 50,
    description:
      'Aprende el orden de las cuerdas (4ª Sol-G, 3ª Do-C, 2ª Mi-E, 1ª La-A) y afínalas con el micrófono.',
  },
  {
    id: 'node-2-c-am',
    order: 2,
    title: '2. Tus primeros 2 acordes: C y Am',
    subtitle: 'Un solo dedo para empezar a sonar bien',
    category: 'acordes',
    targetTab: 'acordes',
    targetItemId: 'C',
    xpReward: 75,
    description:
      'Domina Do Mayor (dedo 3 en A3) y La Menor (dedo 2 en G2). ¡Verás qué rápido suenan!',
  },
  {
    id: 'node-3-f-g',
    order: 3,
    title: '3. Completa los 4 Acordes Mágicos: F y G',
    subtitle: 'Con C, Am, F y G tocarás cientos de canciones',
    category: 'acordes',
    targetTab: 'acordes',
    targetItemId: 'F',
    xpReward: 100,
    description:
      'Aprende Fa Mayor (dedos 1 y 2) y el triángulo de Sol Mayor (dedos 1, 2 y 3).',
  },
  {
    id: 'node-4-island-strum',
    order: 4,
    title: '4. El Rasgueo Rey: Island Strum',
    subtitle: 'D - D U - U D U con uña y yema del Índice',
    category: 'rasgueos',
    targetTab: 'rasgueos',
    targetItemId: 'island-strum',
    xpReward: 100,
    description:
      'Entrena el movimiento de péndulo de la mano derecha siguiendo el metrónomo.',
  },
  {
    id: 'node-5-chord-changes',
    order: 5,
    title: '5. Reto de Cambios Rápidos (1 Minuto)',
    subtitle: 'Cambia entre C ↔ F y Am ↔ G sin perder el ritmo',
    category: 'cambios',
    targetTab: 'acordes',
    xpReward: 120,
    description:
      'Supera los 20 cambios por minuto para que las canciones fluyan sin pausas.',
  },
  {
    id: 'node-6-first-anthem',
    order: 6,
    title: '6. Tu Primer Himno: Riptide o La Bamba',
    subtitle: 'Une acordes + rasgueo al ritmo de la canción',
    category: 'canciones',
    targetTab: 'canciones',
    targetItemId: 'riptide',
    xpReward: 150,
    description:
      'Toca una canción completa de principio a fin siguiendo el teleprompter rítmico.',
  },
  {
    id: 'node-7-pima',
    order: 7,
    title: '7. Primeros Punteos: Arpegio P-I-M-A',
    subtitle: 'Un dedo de la mano derecha para cada cuerda',
    category: 'punteos',
    targetTab: 'punteos',
    targetItemId: 'pima-c-am-f-g',
    xpReward: 150,
    description:
      'Descubre el fingerpicking asignando Pulgar, Índice, Medio y Anular a cada cuerda.',
  },
  {
    id: 'node-8-melody',
    order: 8,
    title: '8. Melodías y Nuevos Acordes (Dm, Em, E7)',
    subtitle: 'Sube de nivel para tocar Hallelujah y Hotel California',
    category: 'punteos',
    targetTab: 'punteos',
    targetItemId: 'oda-alegria',
    xpReward: 200,
    description:
      'Toca melodías nota a nota y amplía tu vocabulario de acordes.',
  },
];

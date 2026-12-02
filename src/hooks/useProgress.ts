import { useCallback, useEffect, useState } from 'react';
import type { Song, UserProgress } from '../types/music';

const STORAGE_KEY = 'ukequest_progress_v1';

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_PROGRESS: UserProgress = {
  xp: 0,
  level: 1,
  streakDays: 1,
  lastPracticeDate: todayStr(),
  dailyMinutesGoal: 10,
  todayMinutes: 0,
  completedNodes: [],
  masteredChords: [],
  bestChordChangeScore: {},
  leftHanded: false,
  micSensitivity: 1.0,
  srs: {
    C: { id: 'C', type: 'chord', nextReviewAt: Date.now(), intervalDays: 1, ease: 2.5, mistakes: 0 },
    Am: { id: 'Am', type: 'chord', nextReviewAt: Date.now(), intervalDays: 1, ease: 2.5, mistakes: 0 },
    F: { id: 'F', type: 'chord', nextReviewAt: Date.now(), intervalDays: 1, ease: 2.5, mistakes: 0 },
    G: { id: 'G', type: 'chord', nextReviewAt: Date.now(), intervalDays: 1, ease: 2.5, mistakes: 0 },
  },
  customSongs: [],
};

function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const today = todayStr();
    let streakDays = parsed.streakDays ?? 1;
    let todayMinutes = parsed.todayMinutes ?? 0;

    if (parsed.lastPracticeDate && parsed.lastPracticeDate !== today) {
      const last = new Date(parsed.lastPracticeDate);
      const now = new Date(today);
      const diffDays = Math.round((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        streakDays += 1;
      } else if (diffDays > 1) {
        streakDays = 1;
      }
      todayMinutes = 0;
    }

    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      streakDays,
      todayMinutes,
      lastPracticeDate: today,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function calcLevel(xp: number): number {
  return Math.floor(xp / 150) + 1;
}

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(loadProgress);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore quota errors
    }
  }, [progress]);

  const addXp = useCallback((amount: number, minutesPracticed = 1) => {
    setProgress((prev) => {
      const nextXp = prev.xp + amount;
      return {
        ...prev,
        xp: nextXp,
        level: calcLevel(nextXp),
        todayMinutes: prev.todayMinutes + minutesPracticed,
        lastPracticeDate: todayStr(),
      };
    });
  }, []);

  const completeNode = useCallback((nodeId: string, xpReward: number) => {
    setProgress((prev) => {
      if (prev.completedNodes.includes(nodeId)) return prev;
      const nextXp = prev.xp + xpReward;
      return {
        ...prev,
        xp: nextXp,
        level: calcLevel(nextXp),
        completedNodes: [...prev.completedNodes, nodeId],
        todayMinutes: prev.todayMinutes + 2,
      };
    });
  }, []);

  const markChordMastered = useCallback((chordId: string) => {
    setProgress((prev) => {
      const already = prev.masteredChords.includes(chordId);
      const nextXp = already ? prev.xp + 10 : prev.xp + 30;
      const prevSrs = prev.srs[chordId] ?? {
        id: chordId,
        type: 'chord' as const,
        nextReviewAt: Date.now(),
        intervalDays: 1,
        ease: 2.5,
        mistakes: 0,
      };
      const nextInterval = Math.round(prevSrs.intervalDays * prevSrs.ease);
      return {
        ...prev,
        xp: nextXp,
        level: calcLevel(nextXp),
        todayMinutes: prev.todayMinutes + 1,
        masteredChords: already ? prev.masteredChords : [...prev.masteredChords, chordId],
        srs: {
          ...prev.srs,
          [chordId]: {
            ...prevSrs,
            intervalDays: Math.max(1, nextInterval),
            nextReviewAt: Date.now() + Math.max(1, nextInterval) * 24 * 60 * 60 * 1000,
          },
        },
      };
    });
  }, []);

  const recordChordChangeBest = useCallback((pairKey: string, score: number) => {
    setProgress((prev) => {
      const currentBest = prev.bestChordChangeScore[pairKey] ?? 0;
      return {
        ...prev,
        xp: prev.xp + 25,
        level: calcLevel(prev.xp + 25),
        todayMinutes: prev.todayMinutes + 1,
        bestChordChangeScore: {
          ...prev.bestChordChangeScore,
          [pairKey]: Math.max(currentBest, score),
        },
      };
    });
  }, []);

  const toggleLeftHanded = useCallback(() => {
    setProgress((prev) => ({ ...prev, leftHanded: !prev.leftHanded }));
  }, []);

  const addCustomSong = useCallback((song: Song) => {
    setProgress((prev) => ({
      ...prev,
      customSongs: [song, ...prev.customSongs],
    }));
  }, []);

  return {
    progress,
    addXp,
    completeNode,
    markChordMastered,
    recordChordChangeBest,
    toggleLeftHanded,
    addCustomSong,
  };
}

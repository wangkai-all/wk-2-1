import { create } from 'zustand';
import type { Work } from '@/types';
import { deepClone } from '@/utils';

interface HistoryState {
  past: Work[];
  future: Work[];
}

interface HistoryActions {
  captureHistory: (work: Work) => void;
  undo: () => Work | null;
  redo: () => Work | null;
  canUndo: () => boolean;
  canRedo: () => boolean;
  clearHistory: () => void;
}

const MAX_HISTORY_SIZE = 50;

export const useHistoryStore = create<HistoryState & HistoryActions>((set, get) => ({
  past: [],
  future: [],

  captureHistory: (work: Work) => {
    const { past } = get();
    const clonedWork = deepClone(work);
    
    const newPast = [...past, clonedWork];
    if (newPast.length > MAX_HISTORY_SIZE) {
      newPast.shift();
    }
    
    set({
      past: newPast,
      future: []
    });
  },

  undo: () => {
    const { past, future } = get();
    if (past.length === 0) return null;

    const newPast = [...past];
    const previous = newPast.pop()!;
    const current = get().past[get().past.length - 1] || null;

    set({
      past: newPast,
      future: current ? [current, ...future] : future
    });

    return deepClone(previous);
  },

  redo: () => {
    const { past, future } = get();
    if (future.length === 0) return null;

    const newFuture = [...future];
    const next = newFuture.shift()!;

    set({
      past: [...past, next],
      future: newFuture
    });

    return deepClone(next);
  },

  canUndo: () => {
    return get().past.length > 0;
  },

  canRedo: () => {
    return get().future.length > 0;
  },

  clearHistory: () => {
    set({
      past: [],
      future: []
    });
  }
}));

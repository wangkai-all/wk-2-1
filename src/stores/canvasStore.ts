import { create } from 'zustand';

interface CanvasState {
  zoom: number;
  panX: number;
  panY: number;
  gridVisible: boolean;
  snapEnabled: boolean;
  guidesEnabled: boolean;
  activeArtboardId: string | null;
}

interface CanvasActions {
  setZoom: (zoom: number) => void;
  setPan: (x: number, y: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  toggleGrid: () => void;
  toggleSnap: () => void;
  toggleGuides: () => void;
  setActiveArtboard: (id: string | null) => void;
}

const DEFAULT_ZOOM = 1;
const MIN_ZOOM = 0.1;
const MAX_ZOOM = 5;
const ZOOM_STEP = 0.1;

export const useCanvasStore = create<CanvasState & CanvasActions>((set, get) => ({
  zoom: DEFAULT_ZOOM,
  panX: 0,
  panY: 0,
  gridVisible: true,
  snapEnabled: true,
  guidesEnabled: true,
  activeArtboardId: null,

  setZoom: (zoom: number) => {
    const clampedZoom = Math.min(Math.max(zoom, MIN_ZOOM), MAX_ZOOM);
    set({ zoom: clampedZoom });
  },

  setPan: (x: number, y: number) => {
    set({ panX: x, panY: y });
  },

  zoomIn: () => {
    const { zoom } = get();
    const newZoom = Math.min(zoom + ZOOM_STEP, MAX_ZOOM);
    set({ zoom: newZoom });
  },

  zoomOut: () => {
    const { zoom } = get();
    const newZoom = Math.max(zoom - ZOOM_STEP, MIN_ZOOM);
    set({ zoom: newZoom });
  },

  resetView: () => {
    set({
      zoom: DEFAULT_ZOOM,
      panX: 0,
      panY: 0
    });
  },

  toggleGrid: () => {
    set((state) => ({ gridVisible: !state.gridVisible }));
  },

  toggleSnap: () => {
    set((state) => ({ snapEnabled: !state.snapEnabled }));
  },

  toggleGuides: () => {
    set((state) => ({ guidesEnabled: !state.guidesEnabled }));
  },

  setActiveArtboard: (id: string | null) => {
    set({ activeArtboardId: id });
  }
}));

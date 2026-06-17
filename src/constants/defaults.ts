import type { ImageFilters } from '@/types';

export const DEFAULT_CANVAS_SIZE = {
  width: 800,
  height: 600,
};

export const DEFAULT_ZOOM = 1;
export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 5;

export const DEFAULT_FONTS = [
  'Inter',
  'Arial',
  'Microsoft YaHei',
  'SimHei',
  'SimSun',
  'KaiTi',
  'STSong',
];

export const DEFAULT_IMAGE_FILTERS: ImageFilters = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  grayscale: 0,
  sepia: 0,
  hueRotate: 0,
  blur: 0,
};

export const SNAP_THRESHOLD = 5;
export const ROTATION_SNAP = 15;

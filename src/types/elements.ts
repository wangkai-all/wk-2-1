export type ElementType = 'text' | 'image' | 'shape' | 'icon' | 'qrcode' | 'background';

export type FontWeight = 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;

export type ShapeType =
  | 'rect'
  | 'circle'
  | 'ellipse'
  | 'triangle'
  | 'diamond'
  | 'pentagon'
  | 'hexagon'
  | 'star'
  | 'heart'
  | 'arrow'
  | 'line';

export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'color-dodge'
  | 'color-burn'
  | 'hard-light'
  | 'soft-light';

export type ResizeHandle = 'n' | 's' | 'e' | 'w' | 'nw' | 'ne' | 'sw' | 'se' | 'rotate';

export type Alignment = 'left' | 'center-h' | 'right' | 'top' | 'center-v' | 'bottom';

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Shadow {
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  inset: boolean;
}

export interface TextShadow {
  x: number;
  y: number;
  blur: number;
  color: string;
}

export interface Stroke {
  width: number;
  color: string;
  dashArray?: number[];
  lineCap?: 'butt' | 'round' | 'square';
  lineJoin?: 'miter' | 'round' | 'bevel';
}

export interface SolidFill {
  type: 'solid';
  color: string;
}

export interface GradientStop {
  color: string;
  offset: number;
}

export interface LinearGradientFill {
  type: 'linear';
  angle: number;
  stops: GradientStop[];
}

export interface RadialGradientFill {
  type: 'radial';
  cx: number;
  cy: number;
  r: number;
  stops: GradientStop[];
}

export type Fill = SolidFill | LinearGradientFill | RadialGradientFill;

export interface ImageFilters {
  brightness: number;
  contrast: number;
  saturate: number;
  grayscale: number;
  sepia: number;
  hueRotate: number;
  blur: number;
}

export interface Crop {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export interface Pattern {
  type: 'dots' | 'grid' | 'lines' | 'diagonal';
  color: string;
  size: number;
  opacity: number;
}

export interface BaseElement {
  id: string;
  type: ElementType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  flippedX: boolean;
  flippedY: boolean;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  shadow?: Shadow;
  blendMode?: BlendMode;
  groupId?: string;
  zIndex: number;
  createdAt: number;
  updatedAt: number;
}

export interface TextElement extends BaseElement {
  type: 'text';
  content: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: FontWeight;
  fontStyle: 'normal' | 'italic';
  textAlign: 'left' | 'center' | 'right';
  verticalAlign: 'top' | 'middle' | 'bottom';
  lineHeight: number;
  letterSpacing: number;
  fill: Fill;
  stroke?: Stroke;
  textShadow?: TextShadow;
  isPlaceholder?: boolean;
  placeholderType?: 'title' | 'subtitle' | 'body';
}

export interface ImageElement extends BaseElement {
  type: 'image';
  src: string;
  assetId?: string;
  filters: ImageFilters;
  crop?: Crop;
  objectFit: 'cover' | 'contain' | 'fill';
  isPlaceholder?: boolean;
  placeholderRatio?: number;
}

export interface ShapeElement extends BaseElement {
  type: 'shape';
  shapeType: ShapeType;
  fill: Fill;
  stroke?: Stroke;
  pathData?: string;
}

export interface IconElement extends BaseElement {
  type: 'icon';
  iconName: string;
  iconSet: string;
  fill: Fill;
  stroke?: Stroke;
}

export interface QRCodeElement extends BaseElement {
  type: 'qrcode';
  content: string;
  foregroundColor: string;
  backgroundColor: string;
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
  margin: number;
  dotScale: number;
}

export interface BackgroundElement extends BaseElement {
  type: 'background';
  fill: Fill;
  image?: string;
  imageOpacity?: number;
  blur?: number;
  pattern?: Pattern;
}

export type AnyElement =
  | TextElement
  | ImageElement
  | ShapeElement
  | IconElement
  | QRCodeElement
  | BackgroundElement;

export interface Artboard {
  id: string;
  name: string;
  width: number;
  height: number;
  backgroundColor: string;
  backgroundElement?: BackgroundElement;
  elements: AnyElement[];
  x: number;
  y: number;
  zIndex: number;
}

export interface Work {
  id: string;
  name: string;
  thumbnail?: string;
  artboards: Artboard[];
  activeArtboardId: string;
  zoom: number;
  panX: number;
  panY: number;
  selectedElementIds: string[];
  gridVisible: boolean;
  snapEnabled: boolean;
  guidesEnabled: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Brand {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColors: string[];
  fonts: string[];
  logos: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Template {
  id: string;
  name: string;
  category: string;
  subcategory?: string;
  width: number;
  height: number;
  thumbnail: string;
  tags: string[];
  artboard: Omit<Artboard, 'id'>;
  isBuiltIn: boolean;
  createdAt: number;
}

export interface Asset {
  id: string;
  name: string;
  type: 'image' | 'icon' | 'shape' | 'background';
  category: string;
  url: string;
  meta?: Record<string, any>;
  createdAt: number;
}

export interface GuideLine {
  type: 'left' | 'right' | 'top' | 'bottom' | 'center-h' | 'center-v';
  position: number;
  targetElementId?: string;
}

export interface DistanceGuide {
  from: Point;
  to: Point;
  distance: number;
}

export interface SnapResult {
  snapped: boolean;
  snapX?: number;
  snapY?: number;
  horizontalGuide?: GuideLine;
  verticalGuide?: GuideLine;
  centerGuide?: GuideLine;
  distanceGuides: DistanceGuide[];
}

export interface ExportOptions {
  format: 'png' | 'jpg' | 'svg' | 'pdf';
  scale?: number;
  quality?: number;
  transparent?: boolean;
  embedImages?: boolean;
  pages?: number[];
}

export interface HistoryState {
  past: Work[];
  future: Work[];
}

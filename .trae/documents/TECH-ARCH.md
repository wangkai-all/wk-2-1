## 1. 架构设计

### 1.1 整体架构分层

```mermaid
graph TD
    subgraph "UI 层 (React Components)"
        A1["顶部工具栏 Toolbar"]
        A2["左侧面板 LeftPanel"]
        A3["画布 Canvas"]
        A4["右侧属性面板 PropertyPanel"]
        A5["图层列表 LayerList"]
    end

    subgraph "状态管理层 (Zustand Stores)"
        B1["画布状态 CanvasStore"]
        B2["元素状态 ElementStore"]
        B3["历史状态 HistoryStore"]
        B4["品牌状态 BrandStore"]
        B5["模板状态 TemplateStore"]
    end

    subgraph "核心引擎层 (Core Engines)"
        C1["渲染引擎 RenderEngine"]
        C2["变换引擎 TransformEngine"]
        C3["对齐吸附引擎 SnapEngine"]
        C4["导出引擎 ExportEngine"]
    end

    subgraph "元素系统 (Element System)"
        D1["元素注册中心 ElementRegistry"]
        D2["基础元素 BaseElement"]
        D3["文字元素 TextElement"]
        D4["图片元素 ImageElement"]
        D5["形状元素 ShapeElement"]
        D6["图标元素 IconElement"]
        D7["二维码元素 QrcodeElement"]
        D8["背景元素 BackgroundElement"]
    end

    subgraph "数据持久层 (Storage)"
        E1["IndexedDB 封装 IDBService"]
        E2["作品存储 WorksRepository"]
        E3["素材存储 AssetRepository"]
        E4["模板存储 TemplateRepository"]
        E5["品牌存储 BrandRepository"]
    end

    A1 --> B1
    A2 --> B4
    A2 --> B5
    A3 --> B2
    A4 --> B2
    A5 --> B2
    B1 --> C1
    B2 --> C2
    B2 --> C3
    B2 --> C4
    C1 --> D1
    B2 --> E2
    B4 --> E5
    B5 --> E4
    E1 --> E2
    E1 --> E3
    E1 --> E4
    E1 --> E5
```

### 1.2 模块划分与职责

| 模块 | 目录 | 核心职责 |
|------|------|----------|
| **类型定义** | `src/types/` | 所有 TypeScript 类型、接口、枚举定义 |
| **元素系统** | `src/elements/` | 元素基类、各元素实现、注册中心、渲染器 |
| **核心引擎** | `src/engines/` | 渲染、变换、吸附、导出四大引擎 |
| **状态管理** | `src/stores/` | Zustand stores，按领域拆分 |
| **React 组件** | `src/components/` | UI 组件，按功能分组 |
| **工具函数** | `src/utils/` | 通用工具、数学计算、颜色处理等 |
| **数据存储** | `src/storage/` | IndexedDB 封装与各 Repository |
| **Hooks** | `src/hooks/` | 自定义 React Hooks |
| **常量** | `src/constants/` | 配置常量、默认值、快捷键定义 |
| **模板数据** | `src/data/` | 内置模板、形状、图标素材 |

---

## 2. 技术栈说明

| 层级 | 技术选型 | 版本 | 用途说明 |
|------|----------|------|----------|
| 前端框架 | React | ^18.2.0 | UI 框架 |
| 类型系统 | TypeScript | ^5.3.0 | 类型安全 |
| 构建工具 | Vite | ^5.0.0 | 构建与开发服务器 |
| 样式方案 | Tailwind CSS | ^3.4.0 | 原子化 CSS |
| 状态管理 | Zustand | ^4.4.0 | 轻量状态管理 |
| 图标库 | lucide-react | ^0.294.0 | 界面图标 |
| 画布渲染 | 原生 SVG/CSS | - | 元素渲染，无需 Canvas 库 |
| 导出 PNG/JPG | html2canvas | ^1.4.1 | DOM 转图片 |
| 导出 PDF | jspdf | ^2.5.1 | PDF 生成 |
| 二维码生成 | qrcode | ^1.5.3 | 二维码渲染 |
| IndexedDB | idb | ^7.1.1 | IndexedDB Promise 封装 |
| 颜色处理 | tinycolor2 | ^1.5.2 | 颜色转换与计算 |

---

## 3. 路由定义

| 路由 | 页面组件 | 功能说明 |
|------|----------|----------|
| `/` | `HomePage` | 首页，展示模板选择和我的作品入口 |
| `/designer/:workId?` | `DesignerPage` | 设计器主页面，可选 workId 打开已有作品 |
| `/templates` | `TemplatesPage` | 模板库浏览页 |
| `/works` | `WorksPage` | 我的作品管理页 |

---

## 4. 核心数据模型

### 4.1 元素 Schema 定义

所有元素继承自 `BaseElement`，通过 `type` 字段区分类型。

```typescript
// ==========================================
// 基础元素接口 - 所有元素的公共属性
// ==========================================
interface BaseElement {
  id: string;                    // 唯一标识，UUID v4
  type: ElementType;             // 元素类型，用于注册查找
  name: string;                  // 显示名称
  x: number;                     // 左上角 X 坐标（相对画板）
  y: number;                     // 左上角 Y 坐标（相对画板）
  width: number;                 // 元素宽度
  height: number;                // 元素高度
  rotation: number;              // 旋转角度（度数，0-360）
  opacity: number;               // 透明度（0-1）
  visible: boolean;              // 是否可见
  locked: boolean;               // 是否锁定
  flippedX: boolean;             // X 轴翻转
  flippedY: boolean;             // Y 轴翻转
  borderRadius?: number;         // 边框圆角
  borderWidth?: number;          // 边框宽度
  borderColor?: string;          // 边框颜色
  shadow?: Shadow;               // 阴影配置
  blendMode?: BlendMode;         // 混合模式
  groupId?: string;              // 所属组 ID
  zIndex: number;                // 层级顺序
  createdAt: number;             // 创建时间戳
  updatedAt: number;             // 更新时间戳
}

// ==========================================
// 文字元素 - 继承 BaseElement
// ==========================================
interface TextElement extends BaseElement {
  type: 'text';
  content: string;               // 文字内容
  fontFamily: string;            // 字体
  fontSize: number;              // 字号（px）
  fontWeight: FontWeight;        // 字重
  fontStyle: 'normal' | 'italic';// 斜体
  textAlign: 'left' | 'center' | 'right'; // 水平对齐
  verticalAlign: 'top' | 'middle' | 'bottom'; // 垂直对齐
  lineHeight: number;            // 行高（倍数，如 1.5）
  letterSpacing: number;         // 字距（px）
  fill: Fill;                    // 填充（纯色/渐变）
  stroke?: Stroke;               // 描边
  textShadow?: TextShadow;       // 文字阴影
  isPlaceholder?: boolean;       // 是否为模板占位文字
  placeholderType?: 'title' | 'subtitle' | 'body'; // 占位类型
}

// ==========================================
// 图片元素 - 继承 BaseElement
// ==========================================
interface ImageElement extends BaseElement {
  type: 'image';
  src: string;                   // 图片 URL (base64 或 blob)
  assetId?: string;              // 关联素材库 ID
  filters: ImageFilters;         // 滤镜配置
  crop?: Crop;                   // 裁剪配置
  objectFit: 'cover' | 'contain' | 'fill'; // 填充方式
  isPlaceholder?: boolean;       // 是否为模板占位图
  placeholderRatio?: number;     // 占位图宽高比
}

// ==========================================
// 形状元素 - 继承 BaseElement
// ==========================================
interface ShapeElement extends BaseElement {
  type: 'shape';
  shapeType: ShapeType;          // 形状类型：rect, circle, triangle, etc.
  fill: Fill;                    // 填充
  stroke?: Stroke;               // 描边
  pathData?: string;             // 自定义 SVG path
}

// ==========================================
// 图标元素 - 继承 BaseElement
// ==========================================
interface IconElement extends BaseElement {
  type: 'icon';
  iconName: string;              // 图标名称
  iconSet: string;               // 图标集
  fill: Fill;                    // 填充颜色
  stroke?: Stroke;               // 描边
}

// ==========================================
// 二维码元素 - 继承 BaseElement
// ==========================================
interface QRCodeElement extends BaseElement {
  type: 'qrcode';
  content: string;               // 二维码内容
  foregroundColor: string;       // 前景色
  backgroundColor: string;       // 背景色
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H'; // 容错等级
  margin: number;                // 边距
  dotScale: number;              // 点缩放（0.3-1.0）
}

// ==========================================
// 背景元素 - 单例，每个画板一个
// ==========================================
interface BackgroundElement extends BaseElement {
  type: 'background';
  fill: Fill;                    // 背景填充
  image?: string;                // 背景图片
  imageOpacity?: number;         // 背景图片透明度
  blur?: number;                 // 背景模糊
  pattern?: Pattern;             // 图案填充
}

// ==========================================
// 辅助类型定义
// ==========================================
type ElementType = 'text' | 'image' | 'shape' | 'icon' | 'qrcode' | 'background';

interface Shadow {
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  inset: boolean;
}

interface TextShadow {
  x: number;
  y: number;
  blur: number;
  color: string;
}

interface Stroke {
  width: number;
  color: string;
  dashArray?: number[];
  lineCap?: 'butt' | 'round' | 'square';
  lineJoin?: 'miter' | 'round' | 'bevel';
}

interface SolidFill {
  type: 'solid';
  color: string;
}

interface GradientStop {
  color: string;
  offset: number; // 0-1
}

interface LinearGradientFill {
  type: 'linear';
  angle: number; // 0-360
  stops: GradientStop[];
}

interface RadialGradientFill {
  type: 'radial';
  cx: number;    // 中心 X 0-1
  cy: number;    // 中心 Y 0-1
  r: number;     // 半径
  stops: GradientStop[];
}

type Fill = SolidFill | LinearGradientFill | RadialGradientFill;

interface ImageFilters {
  brightness: number;    // 0-200, default 100
  contrast: number;      // 0-200, default 100
  saturate: number;      // 0-200, default 100
  grayscale: number;     // 0-100, default 0
  sepia: number;         // 0-100, default 0
  hueRotate: number;     // 0-360, default 0
  blur: number;          // 0-20, default 0
}

interface Crop {
  x: number;     // 裁剪区域 X 0-1
  y: number;     // 裁剪区域 Y 0-1
  width: number; // 裁剪宽度 0-1
  height: number;// 裁剪高度 0-1
  rotation: number; // 裁剪旋转
}

type ShapeType = 'rect' | 'circle' | 'ellipse' | 'triangle' | 'diamond' | 
                 'pentagon' | 'hexagon' | 'star' | 'heart' | 'arrow' | 'line';

type BlendMode = 'normal' | 'multiply' | 'screen' | 'overlay' | 'darken' | 
                 'lighten' | 'color-dodge' | 'color-burn' | 'hard-light' | 'soft-light';

type FontWeight = 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;
```

### 4.2 画板与作品模型

```typescript
interface Artboard {
  id: string;
  name: string;
  width: number;       // 画板宽度（px）
  height: number;      // 画板高度（px）
  backgroundColor: string;
  backgroundElement?: BackgroundElement;
  elements: BaseElement[];
  x: number;           // 画板在画布中的位置
  y: number;
  zIndex: number;
}

interface Work {
  id: string;
  name: string;
  thumbnail?: string;  // 缩略图 base64
  artboards: Artboard[];
  activeArtboardId: string;
  zoom: number;        // 画布缩放比例
  panX: number;        // 画布平移 X
  panY: number;        // 画布平移 Y
  selectedElementIds: string[];
  gridVisible: boolean;
  snapEnabled: boolean;
  guidesEnabled: boolean;
  createdAt: number;
  updatedAt: number;
}

interface Brand {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColors: string[];
  fonts: string[];
  logos: string[];     // logo 图片 URL 列表
  createdAt: number;
  updatedAt: number;
}

interface Template {
  id: string;
  name: string;
  category: string;    // 分类：社交媒体、海报、名片等
  subcategory?: string;
  width: number;
  height: number;
  thumbnail: string;
  tags: string[];
  artboard: Omit<Artboard, 'id'>; // 模板数据
  isBuiltIn: boolean;  // 是否内置模板
  createdAt: number;
}

interface Asset {
  id: string;
  name: string;
  type: 'image' | 'icon' | 'shape' | 'background';
  category: string;
  url: string;         // base64 或 blob URL
  meta?: Record<string, any>;
  createdAt: number;
}
```

---

## 5. 元素注册契约

### 5.1 新增元素类型的完整流程

要新增一种元素类型（例如 `video` 或 `chart`），需要完成以下步骤：

#### 步骤 1: 定义类型接口 (`src/types/elements.ts`)

```typescript
export interface VideoElement extends BaseElement {
  type: 'video';
  src: string;
  poster?: string;
  autoPlay: boolean;
  loop: boolean;
  muted: boolean;
  controls: boolean;
}

// 在 ElementType 联合类型中追加
export type ElementType = 'text' | 'image' | ... | 'video';
export type AnyElement = TextElement | ImageElement | ... | VideoElement;
```

#### 步骤 2: 创建元素渲染器 (`src/elements/VideoElement.tsx`)

```typescript
import React from 'react';
import { registerElement, ElementRendererProps } from './registry';
import { VideoElement } from '@/types';

// 实现渲染组件
const VideoRenderer: React.FC<ElementRendererProps<VideoElement>> = ({
  element,
  isSelected,
  onMouseDown,
}) => {
  const { x, y, width, height, rotation, opacity, src, poster, controls } = element;
  
  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rotation}, ${width/2}, ${height/2})`}
      opacity={opacity}
      onMouseDown={onMouseDown}
      style={{ cursor: isSelected ? 'move' : 'pointer' }}
    >
      <foreignObject width={width} height={height}>
        <video
          src={src}
          poster={poster}
          controls={controls}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </foreignObject>
      {isSelected && (
        <rect
          width={width}
          height={height}
          fill="none"
          stroke="#6366F1"
          strokeWidth={1}
          strokeDasharray="4,2"
          pointerEvents="none"
        />
      )}
    </g>
  );
};

// 注册元素
registerElement({
  type: 'video',
  name: '视频',
  icon: 'Video',  // lucide icon name
  renderer: VideoRenderer,
  
  // 创建默认元素的工厂函数
  create: (x: number, y: number, width: number, height: number): VideoElement => ({
    id: generateId(),
    type: 'video',
    name: '视频',
    x, y, width, height,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    flippedX: false,
    flippedY: false,
    zIndex: getNextZIndex(),
    src: '',
    poster: '',
    autoPlay: false,
    loop: false,
    muted: false,
    controls: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }),
  
  // 属性面板组件（可选，不提供则使用通用面板）
  propertyPanel: VideoPropertyPanel,
  
  // 导出为 SVG 的转换器
  toSVG: (element: VideoElement): string => {
    return `
      <foreignObject x="${element.x}" y="${element.y}" 
        width="${element.width}" height="${element.height}">
        <video src="${element.src}" />
      </foreignObject>
    `;
  },
  
  // 导出为 Canvas 的绘制器
  toCanvas: (element: VideoElement, ctx: CanvasRenderingContext2D): void => {
    // 绘制视频帧到 canvas
  },
  
  // 校验函数（可选）
  validate: (element: VideoElement): string[] => {
    const errors: string[] = [];
    if (!element.src) errors.push('视频地址不能为空');
    return errors;
  },
  
  // 克隆函数（可选，默认深拷贝）
  clone: (element: VideoElement): VideoElement => ({
    ...deepClone(element),
    id: generateId(),
    name: `${element.name} 副本`,
  }),
});
```

#### 步骤 3: 注册契约接口 (`src/elements/registry.ts`)

```typescript
export interface ElementRegistrationConfig<T extends BaseElement = BaseElement> {
  type: T['type'];                          // 元素类型标识
  name: string;                             // 显示名称
  icon: string;                             // 图标名称（lucide）
  renderer: React.FC<ElementRendererProps<T>>; // 渲染组件
  create: (x: number, y: number, width: number, height: number) => T; // 工厂函数
  propertyPanel?: React.FC<PropertyPanelProps<T>>; // 属性面板组件
  toSVG?: (element: T) => string;           // SVG 导出器
  toCanvas?: (element: T, ctx: CanvasRenderingContext2D) => void; // Canvas 导出器
  validate?: (element: T) => string[];      // 校验函数
  clone?: (element: T) => T;                // 克隆函数
  getTextContent?: (element: T) => string;  // 获取文字内容（用于查找替换）
  getImages?: (element: T) => string[];     // 获取图片资源（用于替换）
  defaultSize?: { width: number; height: number }; // 默认尺寸
  supportsRotation?: boolean;               // 是否支持旋转，默认 true
  supportsResize?: boolean;                 // 是否支持缩放，默认 true
  minSize?: { width: number; height: number }; // 最小尺寸
  maxSize?: { width: number; height: number }; // 最大尺寸
}
```

#### 步骤 4: 在入口文件导入注册

在 `src/elements/index.ts` 中添加：

```typescript
import './VideoElement';
```

#### 步骤 5: 添加工具面板项（可选）

在 `src/components/left-panel/ElementsTab.tsx` 中添加到元素列表。

---

## 6. 核心引擎接口

### 6.1 变换引擎

```typescript
interface TransformEngine {
  move(element: BaseElement, dx: number, dy: number): BaseElement;
  resize(
    element: BaseElement,
    handle: ResizeHandle,
    dx: number,
    dy: number,
    options: { maintainAspectRatio?: boolean; fromCenter?: boolean }
  ): BaseElement;
  rotate(element: BaseElement, angle: number, pivot?: Point): BaseElement;
  flip(element: BaseElement, axis: 'x' | 'y'): BaseElement;
  align(elements: BaseElement[], alignment: Alignment): BaseElement[];
  distribute(elements: BaseElement[], direction: 'horizontal' | 'vertical'): BaseElement[];
}

type ResizeHandle = 'n' | 's' | 'e' | 'w' | 'nw' | 'ne' | 'sw' | 'se' | 'rotate';
type Alignment = 'left' | 'center-h' | 'right' | 'top' | 'center-v' | 'bottom';
```

### 6.2 对齐吸附引擎

```typescript
interface SnapEngine {
  enable(): void;
  disable(): void;
  setThreshold(px: number): void;
  
  checkSnap(
    movingElement: BaseElement,
    allElements: BaseElement[],
    artboard: Artboard
  ): SnapResult;
  
  getGuides(snapResult: SnapResult): GuideLine[];
}

interface SnapResult {
  snapped: boolean;
  snapX?: number;       // 吸附后的 X 位置
  snapY?: number;       // 吸附后的 Y 位置
  horizontalGuide?: GuideLine;
  verticalGuide?: GuideLine;
  centerGuide?: GuideLine;
  distanceGuides: DistanceGuide[];
}

interface GuideLine {
  type: 'left' | 'right' | 'top' | 'bottom' | 'center-h' | 'center-v';
  position: number;
  targetElementId?: string;
}
```

### 6.3 导出引擎

```typescript
interface ExportEngine {
  exportPNG(
    artboard: Artboard,
    options: { scale?: number; transparent?: boolean }
  ): Promise<string>;
  
  exportJPG(
    artboard: Artboard,
    options: { scale?: number; quality?: number }
  ): Promise<string>;
  
  exportSVG(
    artboard: Artboard,
    options: { embedImages?: boolean }
  ): Promise<string>;
  
  exportPDF(
    artboards: Artboard[],
    options: { format?: 'a4' | 'letter' | 'fit'; quality?: number }
  ): Promise<Blob>;
  
  download(url: string, filename: string): void;
}
```

---

## 7. IndexedDB 存储设计

### 7.1 数据库结构

```typescript
const DB_SCHEMA = {
  name: 'PosterDesignerDB',
  version: 1,
  stores: [
    {
      name: 'works',
      keyPath: 'id',
      indexes: [
        { name: 'updatedAt', keyPath: 'updatedAt', unique: false },
        { name: 'name', keyPath: 'name', unique: false },
      ],
    },
    {
      name: 'assets',
      keyPath: 'id',
      indexes: [
        { name: 'type', keyPath: 'type', unique: false },
        { name: 'category', keyPath: 'category', unique: false },
        { name: 'createdAt', keyPath: 'createdAt', unique: false },
      ],
    },
    {
      name: 'templates',
      keyPath: 'id',
      indexes: [
        { name: 'category', keyPath: 'category', unique: false },
        { name: 'isBuiltIn', keyPath: 'isBuiltIn', unique: false },
      ],
    },
    {
      name: 'brands',
      keyPath: 'id',
      indexes: [
        { name: 'name', keyPath: 'name', unique: true },
        { name: 'createdAt', keyPath: 'createdAt', unique: false },
      ],
    },
    {
      name: 'history',
      keyPath: 'workId',
      indexes: [
        { name: 'timestamp', keyPath: 'timestamp', unique: false },
      ],
    },
  ],
};
```

---

## 8. 项目目录结构

```
src/
├── types/                      # 类型定义
│   ├── elements.ts            # 元素类型
│   ├── store.ts               # 状态类型
│   └── index.ts               # 导出
├── elements/                   # 元素系统
│   ├── registry.ts            # 元素注册中心
│   ├── BaseElement.tsx        # 基础元素渲染
│   ├── TextElement.tsx        # 文字元素
│   ├── ImageElement.tsx       # 图片元素
│   ├── ShapeElement.tsx       # 形状元素
│   ├── IconElement.tsx        # 图标元素
│   ├── QRCodeElement.tsx      # 二维码元素
│   ├── BackgroundElement.tsx  # 背景元素
│   └── index.ts               # 统一导出
├── engines/                    # 核心引擎
│   ├── RenderEngine.ts        # 渲染引擎
│   ├── TransformEngine.ts     # 变换引擎
│   ├── SnapEngine.ts          # 对齐吸附引擎
│   ├── ExportEngine.ts        # 导出引擎
│   └── index.ts
├── stores/                     # 状态管理
│   ├── canvasStore.ts         # 画布状态
│   ├── elementStore.ts        # 元素状态
│   ├── historyStore.ts        # 历史/撤销重做
│   ├── brandStore.ts          # 品牌套件
│   ├── templateStore.ts       # 模板管理
│   └── index.ts
├── storage/                    # 数据存储
│   ├── idb.ts                 # IndexedDB 封装
│   ├── WorksRepository.ts     # 作品仓储
│   ├── AssetRepository.ts     # 素材仓储
│   ├── TemplateRepository.ts  # 模板仓储
│   ├── BrandRepository.ts     # 品牌仓储
│   └── index.ts
├── components/                 # UI 组件
│   ├── toolbar/               # 顶部工具栏
│   ├── left-panel/            # 左侧面板
│   ├── canvas/                # 画布组件
│   ├── property-panel/        # 右侧属性面板
│   ├── common/                # 通用组件
│   └── context-menu/          # 右键菜单
├── hooks/                      # 自定义 Hooks
│   ├── useCanvas.ts           # 画布操作
│   ├── useElementTransform.ts # 元素变换
│   ├── useDragDrop.ts         # 拖拽处理
│   ├── useKeyboard.ts         # 快捷键
│   └── useAutoSave.ts         # 自动保存
├── utils/                      # 工具函数
│   ├── math.ts                # 数学计算
│   ├── color.ts               # 颜色处理
│   ├── geometry.ts            # 几何计算
│   ├── id.ts                  # ID 生成
│   └── clone.ts               # 深拷贝
├── constants/                  # 常量
│   ├── defaults.ts            # 默认值
│   ├── shortcuts.ts           # 快捷键
│   ├── sizes.ts               # 标准尺寸
│   └── fonts.ts               # 字体列表
├── data/                       # 内置数据
│   ├── templates.ts           # 内置模板
│   ├── shapes.ts              # 内置形状
│   ├── icons.ts               # 内置图标
│   └── backgrounds.ts         # 内置背景
├── pages/                      # 页面
│   ├── HomePage.tsx
│   ├── DesignerPage.tsx
│   ├── TemplatesPage.tsx
│   └── WorksPage.tsx
├── App.tsx
├── main.tsx
└── index.css
```

---

## 9. 状态管理设计

### 9.1 元素状态 Store

```typescript
// src/stores/elementStore.ts
interface ElementState {
  elements: BaseElement[];
  selectedIds: string[];
  clipboard: BaseElement[];
  groupIdMap: Map<string, string[]>; // groupId -> elementIds
  
  // Actions
  addElement: (element: BaseElement) => void;
  updateElement: (id: string, updates: Partial<BaseElement>) => void;
  deleteElement: (id: string) => void;
  duplicateElement: (id: string) => void;
  selectElement: (id: string, multi?: boolean) => void;
  selectAll: () => void;
  clearSelection: () => void;
  bringForward: (id: string) => void;
  sendBackward: (id: string) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  group: (ids: string[]) => void;
  ungroup: (ids: string[]) => void;
  lock: (id: string) => void;
  unlock: (id: string) => void;
  copy: (ids: string[]) => void;
  paste: (x: number, y: number) => void;
}
```

---

## 10. 性能优化策略

1. **虚拟渲染**：超出视口的元素不渲染
2. **批量更新**：使用 `requestAnimationFrame` 合并状态更新
3. **Memo 优化**：元素组件使用 `React.memo`，浅比较 props
4. **局部重绘**：仅更新变化的元素，避免全量重渲染
5. **Web Worker**：导出操作在 Web Worker 中执行，不阻塞 UI
6. **Lazy Loading**：素材图片懒加载，Intersection Observer
7. **防抖节流**：搜索、缩放等操作使用防抖

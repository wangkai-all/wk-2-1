import type { Template, Artboard, TextElement, ShapeElement, Fill } from '@/types';
import { DEFAULT_FONTS } from '@/constants/defaults';

const generateId = (): string => Math.random().toString(36).substring(2, 11);

const solidFill = (color: string): Fill => ({
  type: 'solid',
  color,
});

const createTextElement = (
  content: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fontSize: number,
  fontWeight: number = 400,
  color: string = '#1F2937',
  textAlign: 'left' | 'center' | 'right' = 'left',
  placeholderType?: 'title' | 'subtitle' | 'body'
): TextElement => ({
  id: generateId(),
  type: 'text',
  name: content,
  x,
  y,
  width,
  height,
  rotation: 0,
  opacity: 1,
  visible: true,
  locked: false,
  flippedX: false,
  flippedY: false,
  zIndex: 1,
  createdAt: Date.now(),
  updatedAt: Date.now(),
  content,
  fontFamily: DEFAULT_FONTS[0],
  fontSize,
  fontWeight: fontWeight as any,
  fontStyle: 'normal',
  textAlign,
  verticalAlign: 'middle',
  lineHeight: 1.4,
  letterSpacing: 0,
  fill: solidFill(color),
  isPlaceholder: true,
  placeholderType,
});

const createShapeElement = (
  shapeType: any,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
  pathData?: string
): ShapeElement => ({
  id: generateId(),
  type: 'shape',
  name: shapeType,
  x,
  y,
  width,
  height,
  rotation: 0,
  opacity: 1,
  visible: true,
  locked: false,
  flippedX: false,
  flippedY: false,
  zIndex: 0,
  createdAt: Date.now(),
  updatedAt: Date.now(),
  shapeType,
  fill: solidFill(color),
  pathData,
});

const socialMediaArtboard: Omit<Artboard, 'id'> = {
  name: '社交媒体海报',
  width: 1080,
  height: 1080,
  backgroundColor: '#F3F4F6',
  x: 0,
  y: 0,
  zIndex: 0,
  elements: [
    createShapeElement('rect', 0, 0, 1080, 1080, '#8B5CF6'),
    createShapeElement('circle', -200, 700, 600, 600, '#A78BFA'),
    createShapeElement('circle', 700, -200, 500, 500, '#C4B5FD'),
    createTextElement('创意标题', 100, 400, 880, 120, 72, 700, '#FFFFFF', 'center', 'title'),
    createTextElement('这里是副标题文案，吸引用户注意力', 150, 550, 780, 60, 28, 400, '#F3F4F6', 'center', 'subtitle'),
    createTextElement('点击编辑文字内容', 390, 650, 300, 50, 20, 400, '#E5E7EB', 'center', 'body'),
  ],
};

const businessCardArtboard: Omit<Artboard, 'id'> = {
  name: '名片',
  width: 340,
  height: 204,
  backgroundColor: '#FFFFFF',
  x: 0,
  y: 0,
  zIndex: 0,
  elements: [
    createShapeElement('rect', 0, 0, 340, 204, '#FFFFFF'),
    createShapeElement('rect', 0, 0, 120, 204, '#3B82F6'),
    createTextElement('张三', 140, 40, 180, 40, 28, 700, '#1F2937', 'left', 'title'),
    createTextElement('高级产品经理', 140, 85, 180, 24, 16, 500, '#6B7280', 'left', 'subtitle'),
    createTextElement('📱 138-0000-0000', 140, 130, 180, 20, 12, 400, '#4B5563', 'left', 'body'),
    createTextElement('✉️ zhangsan@example.com', 140, 155, 180, 20, 12, 400, '#4B5563', 'left', 'body'),
    createTextElement('🏢 某某科技有限公司', 140, 180, 180, 20, 11, 400, '#6B7280', 'left', 'body'),
  ],
};

const simplePosterArtboard: Omit<Artboard, 'id'> = {
  name: '简单海报',
  width: 794,
  height: 1123,
  backgroundColor: '#FEF3C7',
  x: 0,
  y: 0,
  zIndex: 0,
  elements: [
    createShapeElement('rect', 0, 0, 794, 1123, '#FEF3C7'),
    createShapeElement('star', 50, 50, 120, 120, '#F59E0B'),
    createShapeElement('heart', 620, 950, 100, 100, '#EF4444'),
    createShapeElement('diamond', 650, 80, 80, 80, '#8B5CF6'),
    createShapeElement('circle', 40, 980, 90, 90, '#10B981'),
    createTextElement('大标题', 100, 400, 594, 100, 64, 800, '#1F2937', 'center', 'title'),
    createTextElement('副标题文字', 200, 520, 394, 50, 28, 500, '#4B5563', 'center', 'subtitle'),
  ],
};

export const builtInTemplates: Template[] = [
  {
    id: 'template-social-media',
    name: '社交媒体海报',
    category: '社交媒体',
    subcategory: '通用',
    width: 1080,
    height: 1080,
    thumbnail: '',
    tags: ['社交媒体', '海报', '通用'],
    artboard: socialMediaArtboard,
    isBuiltIn: true,
    createdAt: Date.now(),
  },
  {
    id: 'template-business-card',
    name: '名片模板',
    category: '名片',
    subcategory: '商务',
    width: 340,
    height: 204,
    thumbnail: '',
    tags: ['名片', '商务', '简洁'],
    artboard: businessCardArtboard,
    isBuiltIn: true,
    createdAt: Date.now(),
  },
  {
    id: 'template-simple-poster',
    name: '简单海报',
    category: '海报',
    subcategory: '通用',
    width: 794,
    height: 1123,
    thumbnail: '',
    tags: ['海报', '通用', '简洁'],
    artboard: simplePosterArtboard,
    isBuiltIn: true,
    createdAt: Date.now(),
  },
];

export const getTemplateById = (id: string): Template | undefined => {
  return builtInTemplates.find((t) => t.id === id);
};

export const getTemplatesByCategory = (category: string): Template[] => {
  return builtInTemplates.filter((t) => t.category === category);
};

export interface SizePreset {
  name: string;
  width: number;
  height: number;
  unit: 'px' | 'mm' | 'cm';
  category: string;
}

const mmToPx = (mm: number): number => Math.round(mm * 3.7795275591);
const cmToPx = (cm: number): number => Math.round(cm * 37.795275591);

export const sizePresets: SizePreset[] = [
  {
    name: '微信朋友圈',
    width: 1080,
    height: 1080,
    unit: 'px',
    category: '社交媒体',
  },
  {
    name: '小红书',
    width: 1080,
    height: 1440,
    unit: 'px',
    category: '社交媒体',
  },
  {
    name: '抖音',
    width: 1080,
    height: 1920,
    unit: 'px',
    category: '社交媒体',
  },
  {
    name: '公众号封面',
    width: 900,
    height: 383,
    unit: 'px',
    category: '社交媒体',
  },
  {
    name: 'A4',
    width: mmToPx(210),
    height: mmToPx(297),
    unit: 'mm',
    category: '海报',
  },
  {
    name: 'A3',
    width: mmToPx(297),
    height: mmToPx(420),
    unit: 'mm',
    category: '海报',
  },
  {
    name: '海报',
    width: cmToPx(50),
    height: cmToPx(70),
    unit: 'cm',
    category: '海报',
  },
  {
    name: '标准名片',
    width: mmToPx(90),
    height: mmToPx(54),
    unit: 'mm',
    category: '名片',
  },
];

import type { Fill, ShapeType } from '@/types';

export interface ShapeData {
  type: ShapeType;
  pathData: string;
  defaultFill: Fill;
}

const defaultSolidFill = (color: string): Fill => ({
  type: 'solid',
  color,
});

export const shapes: ShapeData[] = [
  {
    type: 'rect',
    pathData: 'M0,0 L100,0 L100,100 L0,100 Z',
    defaultFill: defaultSolidFill('#3B82F6'),
  },
  {
    type: 'circle',
    pathData: 'M50,0 C77.6,0 100,22.4 100,50 C100,77.6 77.6,100 50,100 C22.4,100 0,77.6 0,50 C0,22.4 22.4,0 50,0 Z',
    defaultFill: defaultSolidFill('#10B981'),
  },
  {
    type: 'ellipse',
    pathData: 'M50,0 C77.6,0 100,22.4 100,50 C100,77.6 77.6,100 50,100 C22.4,100 0,77.6 0,50 C0,22.4 22.4,0 50,0 Z',
    defaultFill: defaultSolidFill('#F59E0B'),
  },
  {
    type: 'triangle',
    pathData: 'M50,0 L100,100 L0,100 Z',
    defaultFill: defaultSolidFill('#EF4444'),
  },
  {
    type: 'diamond',
    pathData: 'M50,0 L100,50 L50,100 L0,50 Z',
    defaultFill: defaultSolidFill('#8B5CF6'),
  },
  {
    type: 'pentagon',
    pathData: 'M50,0 L97.55,34.55 L79.39,90.45 L20.61,90.45 L2.45,34.55 Z',
    defaultFill: defaultSolidFill('#EC4899'),
  },
  {
    type: 'hexagon',
    pathData: 'M25,0 L75,0 L100,43.3 L75,86.6 L25,86.6 L0,43.3 Z',
    defaultFill: defaultSolidFill('#06B6D4'),
  },
  {
    type: 'star',
    pathData: 'M50,0 L61.8,38.2 L100,38.2 L69.1,61.8 L80.9,100 L50,76.4 L19.1,100 L30.9,61.8 L0,38.2 L38.2,38.2 Z',
    defaultFill: defaultSolidFill('#FBBF24'),
  },
  {
    type: 'heart',
    pathData: 'M50,88.9 C12.5,60.8 0,44.2 0,25.3 C0,9.9 12.5,0 25.5,0 C34.1,0 42.1,4.1 50,10.6 C57.9,4.1 65.9,0 74.5,0 C87.5,0 100,9.9 100,25.3 C100,44.2 87.5,60.8 50,88.9 Z',
    defaultFill: defaultSolidFill('#EF4444'),
  },
  {
    type: 'arrow',
    pathData: 'M65,10 L65,35 L20,35 L20,65 L65,65 L65,90 L100,50 Z',
    defaultFill: defaultSolidFill('#6366F1'),
  },
];

export const getShapeData = (type: ShapeType): ShapeData | undefined => {
  return shapes.find((s) => s.type === type);
};

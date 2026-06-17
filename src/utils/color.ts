import type { Fill, ImageFilters } from '@/types';

/**
 * 将填充样式转换为 CSS 字符串
 * 支持纯色、线性渐变和径向渐变
 * @param fill - 填充样式对象
 * @param width - 元素宽度（用于径向渐变，可选）
 * @param height - 元素高度（用于径向渐变，可选）
 * @returns CSS 颜色或渐变字符串
 */
export function fillToCSS(
  fill: Fill,
  width?: number,
  height?: number
): string {
  if (fill.type === 'solid') {
    return fill.color;
  }

  if (fill.type === 'linear') {
    const stops = fill.stops
      .map((stop) => `${stop.color} ${stop.offset * 100}%`)
      .join(', ');
    return `linear-gradient(${fill.angle}deg, ${stops})`;
  }

  if (fill.type === 'radial') {
    const stops = fill.stops
      .map((stop) => `${stop.color} ${stop.offset * 100}%`)
      .join(', ');

    if (width !== undefined && height !== undefined) {
      const centerX = fill.cx * width;
      const centerY = fill.cy * height;
      const radius = fill.r * Math.max(width, height);
      return `radial-gradient(circle ${radius}px at ${centerX}px ${centerY}px, ${stops})`;
    }

    return `radial-gradient(circle at ${fill.cx * 100}% ${fill.cy * 100}%, ${stops})`;
  }

  return 'transparent';
}

/**
 * 解析 CSS 颜色字符串
 * 支持命名颜色、hex、rgb、rgba、hsl、hsla 格式
 * @param colorStr - CSS 颜色字符串
 * @returns 包含 r, g, b, a 的对象，a 范围 0-1
 */
export function parseColor(
  colorStr: string
): { r: number; g: number; b: number; a: number } {
  const div = document.createElement('div');
  div.style.color = colorStr;
  document.body.appendChild(div);
  const computedColor = getComputedStyle(div).color;
  document.body.removeChild(div);

  const rgbaMatch = computedColor.match(
    /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/
  );

  if (rgbaMatch) {
    return {
      r: parseInt(rgbaMatch[1], 10),
      g: parseInt(rgbaMatch[2], 10),
      b: parseInt(rgbaMatch[3], 10),
      a: rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1
    };
  }

  return { r: 0, g: 0, b: 0, a: 1 };
}

/**
 * 将滤镜配置转换为 CSS filter 字符串
 * @param filters - 滤镜配置对象
 * @returns CSS filter 属性值字符串
 */
export function filtersToCSS(filters: ImageFilters): string {
  const filterList: string[] = [];

  if (filters.brightness !== 1) {
    filterList.push(`brightness(${filters.brightness})`);
  }

  if (filters.contrast !== 1) {
    filterList.push(`contrast(${filters.contrast})`);
  }

  if (filters.saturate !== 1) {
    filterList.push(`saturate(${filters.saturate})`);
  }

  if (filters.grayscale > 0) {
    filterList.push(`grayscale(${filters.grayscale})`);
  }

  if (filters.sepia > 0) {
    filterList.push(`sepia(${filters.sepia})`);
  }

  if (filters.hueRotate !== 0) {
    filterList.push(`hue-rotate(${filters.hueRotate}deg)`);
  }

  if (filters.blur > 0) {
    filterList.push(`blur(${filters.blur}px)`);
  }

  return filterList.length > 0 ? filterList.join(' ') : 'none';
}

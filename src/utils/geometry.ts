import type { BaseElement, Rect, Point } from '@/types';
import { degToRad } from './math';

/**
 * 获取元素的边界框
 * 考虑元素的位置和尺寸，但不考虑旋转
 * @param element - 元素对象
 * @returns 元素的边界框 Rect
 */
export function getElementBounds(element: BaseElement): Rect {
  return {
    x: element.x,
    y: element.y,
    width: element.width,
    height: element.height
  };
}

/**
 * 获取元素的中心点坐标
 * 基于元素的位置和尺寸计算中心点
 * @param element - 元素对象
 * @returns 中心点坐标 Point
 */
export function getElementCenter(element: BaseElement): Point {
  return {
    x: element.x + element.width / 2,
    y: element.y + element.height / 2
  };
}

/**
 * 围绕中心点旋转点
 * 使用旋转矩阵进行坐标变换
 * @param point - 要旋转的点
 * @param center - 旋转中心点
 * @param angleDeg - 旋转角度（度）
 * @returns 旋转后的点坐标
 */
export function rotatePoint(
  point: Point,
  center: Point,
  angleDeg: number
): Point {
  const rad = degToRad(angleDeg);
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const dx = point.x - center.x;
  const dy = point.y - center.y;

  return {
    x: center.x + dx * cos - dy * sin,
    y: center.y + dx * sin + dy * cos
  };
}

/**
 * 判断两个矩形是否相交
 * 使用分离轴定理（SAT）的简化版本
 * @param r1 - 第一个矩形
 * @param r2 - 第二个矩形
 * @returns 如果矩形相交返回 true，否则返回 false
 */
export function doRectsIntersect(r1: Rect, r2: Rect): boolean {
  return !(
    r1.x + r1.width < r2.x ||
    r2.x + r2.width < r1.x ||
    r1.y + r1.height < r2.y ||
    r2.y + r2.height < r1.y
  );
}

/**
 * 获取多个元素的包围盒
 * 计算所有元素的最小和最大 x、y 坐标
 * @param elements - 元素数组
 * @returns 包含所有元素的包围盒 Rect
 * @throws 如果元素数组为空则抛出错误
 */
export function getBoundingRect(elements: BaseElement[]): Rect {
  if (elements.length === 0) {
    throw new Error('Cannot get bounding rect of empty element array');
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const element of elements) {
    const bounds = getElementBounds(element);
    minX = Math.min(minX, bounds.x);
    minY = Math.min(minY, bounds.y);
    maxX = Math.max(maxX, bounds.x + bounds.width);
    maxY = Math.max(maxY, bounds.y + bounds.height);
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY
  };
}

/**
 * 计算两点之间的欧几里得距离
 * @param p1 - 第一个点
 * @param p2 - 第二个点
 * @returns 两点之间的距离
 */
export function distance(p1: Point, p2: Point): number {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

const PI = Math.PI;

/**
 * 角度转弧度
 * @param deg - 角度值
 * @returns 转换后的弧度值
 */
export function degToRad(deg: number): number {
  return (deg * PI) / 180;
}

/**
 * 弧度转角度
 * @param rad - 弧度值
 * @returns 转换后的角度值
 */
export function radToDeg(rad: number): number {
  return (rad * 180) / PI;
}

/**
 * 限制数值在指定范围内
 * @param value - 要限制的值
 * @param min - 最小值
 * @param max - 最大值
 * @returns 限制后的值
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * 线性插值
 * 在 start 和 end 之间根据 t 进行插值
 * @param start - 起始值
 * @param end - 结束值
 * @param t - 插值系数 (0-1)
 * @returns 插值结果
 */
export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

/**
 * 四舍五入到指定精度
 * @param value - 要四舍五入的值
 * @param precision - 精度（小数位数），默认为 0
 * @returns 四舍五入后的值
 */
export function roundToPrecision(value: number, precision: number = 0): number {
  const factor = Math.pow(10, precision);
  return Math.round(value * factor) / factor;
}

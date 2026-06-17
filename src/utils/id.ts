/**
 * UUID v4 生成函数
 * 使用 crypto API 生成符合 RFC 4122 标准的 UUID v4
 * @returns 生成的 UUID 字符串，格式为 xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
 */
export function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }

  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * 获取下一个 zIndex 值
 * 如果提供了 currentMax，则返回 currentMax + 1
 * 如果没有提供，则返回当前时间戳（保证唯一性和递增性）
 * @param currentMax - 当前最大的 zIndex 值（可选）
 * @returns 下一个可用的 zIndex 值
 */
export function getNextZIndex(currentMax?: number): number {
  if (currentMax !== undefined && !isNaN(currentMax)) {
    return currentMax + 1;
  }
  return Date.now();
}

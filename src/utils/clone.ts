/**
 * 深拷贝函数
 * 使用 WeakMap 处理循环引用问题
 * 支持对象、数组、Date、RegExp、Map、Set、基本类型等
 * @param obj - 要深拷贝的对象
 * @returns 深拷贝后的新对象
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  const cache = new WeakMap<object, object>();

  function cloneInternal(value: unknown): unknown {
    if (value === null || typeof value !== 'object') {
      return value;
    }

    if (cache.has(value)) {
      return cache.get(value);
    }

    if (value instanceof Date) {
      return new Date(value.getTime());
    }

    if (value instanceof RegExp) {
      return new RegExp(value.source, value.flags);
    }

    if (value instanceof Map) {
      const map = new Map();
      cache.set(value, map);
      for (const [key, val] of value.entries()) {
        map.set(key, cloneInternal(val));
      }
      return map;
    }

    if (value instanceof Set) {
      const set = new Set();
      cache.set(value, set);
      for (const val of value.values()) {
        set.add(cloneInternal(val));
      }
      return set;
    }

    if (Array.isArray(value)) {
      const arr: unknown[] = [];
      cache.set(value, arr);
      for (let i = 0; i < value.length; i++) {
        arr[i] = cloneInternal(value[i]);
      }
      return arr;
    }

    const clonedObj: Record<string, unknown> = {};
    cache.set(value, clonedObj);

    for (const key in value) {
      if (Object.prototype.hasOwnProperty.call(value, key)) {
        clonedObj[key] = cloneInternal((value as Record<string, unknown>)[key]);
      }
    }

    return clonedObj;
  }

  return cloneInternal(obj) as T;
}

export class TTLCache {
  /**
   * @param {{ max?: number, ttlMs?: number }} [options]
   */
  constructor({ max = 100, ttlMs = 60_000 } = {}) {
    this.max = max;
    this.ttlMs = ttlMs;
    /** @type {Map<string, { value: unknown, expiresAt: number }>} */
    this.map = new Map();
  }

  get(key) {
    const hit = this.map.get(key);
    if (!hit) return undefined;
    if (hit.expiresAt <= Date.now()) {
      this.map.delete(key);
      return undefined;
    }
    return hit.value;
  }

  set(key, value) {
    this.map.delete(key);
    this.map.set(key, { value, expiresAt: Date.now() + this.ttlMs });
    while (this.map.size > this.max) {
      const oldest = this.map.keys().next().value;
      if (oldest === undefined) break;
      this.map.delete(oldest);
    }
  }
}

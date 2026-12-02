/** Browser storage can be unavailable (private mode, policy, or quota errors). */
export const safeStorage = {
  get(key: string): string | null {
    try { return window.localStorage.getItem(key); }
    catch (error) { console.warn(`[BEE LAB] Could not read local storage key "${key}".`, error); return null; }
  },
  set(key: string, value: string): void {
    try { window.localStorage.setItem(key, value); }
    catch (error) { console.warn(`[BEE LAB] Could not save local storage key "${key}".`, error); }
  },
  clear(): void {
    try { window.localStorage.clear(); }
    catch (error) { console.warn('[BEE LAB] Could not clear local storage.', error); }
  },
  number(key: string): number {
    const value = Number(this.get(key) || 0);
    return Number.isFinite(value) ? value : 0;
  },
  json<T>(key: string, fallback: T): T {
    const value = this.get(key);
    if (value === null) return fallback;
    try { return JSON.parse(value) as T; }
    catch (error) { console.warn(`[BEE LAB] Invalid saved data for "${key}"; using defaults.`, error); return fallback; }
  },
};

// Same small surface as localStorage so existing app features keep their behavior.
export const storage = {
  getItem: safeStorage.get,
  setItem: safeStorage.set,
  clear: safeStorage.clear,
};

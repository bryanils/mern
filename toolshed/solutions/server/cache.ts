const entries = new Map<string, unknown>();

export const cache = {
  async remember<T>(key: string, load: () => Promise<T>): Promise<T> {
    if (entries.has(key)) return entries.get(key) as T;
    const value = await load();
    entries.set(key, value);
    return value;
  },
  delete(key: string) {
    entries.delete(key);
  },
  deletePrefix(prefix: string) {
    for (const key of entries.keys()) if (key.startsWith(prefix)) entries.delete(key);
  },
  clear() {
    entries.clear();
  },
};

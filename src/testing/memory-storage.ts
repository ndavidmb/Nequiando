/** Sustituto en memoria de StorageService. Expone `data` para verificar lo persistido. */
export class MemoryStorage {
  readonly data = new Map<string, unknown>();

  async get<T>(key: string, fallback: T): Promise<T> {
    return this.data.has(key) ? (structuredClone(this.data.get(key)) as T) : fallback;
  }

  async set<T>(key: string, value: T): Promise<void> {
    this.data.set(key, structuredClone(value));
  }
}

/** Deja correr las escrituras que los stores lanzan sin esperar (`void repo.save(...)`). */
export const flush = (): Promise<void> => new Promise((resolve) => setTimeout(resolve));

import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage';

/** Única puerta a la persistencia. Las features no saben qué motor hay detrás. */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly ready: Promise<Storage> = new Storage({ name: 'nequiando' }).create();

  async get<T>(key: string, fallback: T): Promise<T> {
    const value = (await (await this.ready).get(key)) as T | null;
    return value ?? fallback;
  }

  async set<T>(key: string, value: T): Promise<void> {
    await (await this.ready).set(key, value);
  }
}

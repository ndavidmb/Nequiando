import { Injectable, inject } from '@angular/core';

import { StorageService } from '../../../core/storage/storage.service';

const NAMES_KEY = 'nequiando.categories';
const LAST_KEY = 'nequiando.lastCategory';

@Injectable({ providedIn: 'root' })
export class CategoryRepository {
  private readonly storage = inject(StorageService);

  async load(): Promise<{ names: string[]; last: string | null }> {
    const [names, last] = await Promise.all([
      this.storage.get<string[]>(NAMES_KEY, []),
      this.storage.get<string | null>(LAST_KEY, null),
    ]);
    return { names, last };
  }

  saveNames(names: readonly string[]): Promise<void> {
    return this.storage.set(NAMES_KEY, names);
  }

  saveLast(name: string | null): Promise<void> {
    return this.storage.set(LAST_KEY, name);
  }
}

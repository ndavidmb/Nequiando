import { Injectable, computed, inject, signal } from '@angular/core';

import { normalize } from '../../../shared/utils/text';

import { CategoryRepository } from './category.repository';

export type RenameError = 'empty' | 'duplicate';

/**
 * Lista de categorías (nombres únicos) y la última usada.
 * No conoce las tareas: las operaciones que tocan tareas las orquesta TaskStore.
 */
@Injectable({ providedIn: 'root' })
export class CategoryStore {
  private readonly repo = inject(CategoryRepository);
  private readonly names = signal<string[]>([]);
  private readonly last = signal<string | null>(null);
  private readonly state = signal<'idle' | 'loading' | 'ready'>('idle');
  private loading?: Promise<void>;

  readonly categories = computed(() => [...this.names()].sort((a, b) => a.localeCompare(b, 'es')));
  readonly lastUsed = this.last.asReadonly();
  readonly status = this.state.asReadonly();

  load(): Promise<void> {
    this.loading ??= this.doLoad();
    return this.loading;
  }

  /** Devuelve el nombre existente si ya hay uno equivalente (sin distinguir mayúsculas ni tildes). */
  ensure(raw: string): string | null {
    const name = raw.trim();
    if (!name) return null;
    const existing = this.find(name);
    if (existing) return existing;
    this.setNames([...this.names(), name]);
    return name;
  }

  find(name: string): string | undefined {
    const key = normalize(name);
    return this.names().find((n) => normalize(n) === key);
  }

  /** Valida un nombre nuevo para `from`. Cambiar solo mayúsculas o tildes de la misma categoría se permite. */
  renameError(from: string, to: string): RenameError | null {
    const name = to.trim();
    if (!name) return 'empty';
    const existing = this.find(name);
    return existing !== undefined && existing !== from ? 'duplicate' : null;
  }

  /** Reemplaza el nombre en la lista y en la última usada. Devuelve el nombre final o null si no es válido. */
  rename(from: string, to: string): string | null {
    if (this.renameError(from, to)) return null;
    const name = to.trim();
    this.setNames(this.names().map((n) => (n === from ? name : n)));
    if (this.last() === from) this.markUsed(name);
    return name;
  }

  remove(name: string): void {
    this.setNames(this.names().filter((n) => n !== name));
    if (this.last() === name) this.markUsed(null);
  }

  markUsed(name: string | null): void {
    this.last.set(name);
    void this.repo.saveLast(name);
  }

  private async doLoad(): Promise<void> {
    this.state.set('loading');
    const { names, last } = await this.repo.load();
    this.names.set(names);
    this.last.set(last);
    this.state.set('ready');
  }

  private setNames(names: string[]): void {
    this.names.set(names);
    void this.repo.saveNames(names);
  }
}

import { Injectable, computed, inject, signal } from '@angular/core';

import { today } from '../../../shared/utils/date';
import { normalize } from '../../../shared/utils/text';
import { CategoryStore } from '../../categories/data-access/category.store';

import { groupByDay } from './task-grouping';
import type { NewTask, Task, TaskFilters } from './task.model';
import { TaskRepository } from './task.repository';

/**
 * Estado de las tareas y de los filtros. Dueño de las operaciones que tocan tareas y categorías
 * a la vez (renombrar y eliminar categoría): TaskStore → CategoryStore, nunca al revés.
 */
@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly repo = inject(TaskRepository);
  private readonly categoryStore = inject(CategoryStore);
  private readonly items = signal<Task[]>([]);
  private readonly state = signal<'idle' | 'loading' | 'ready'>('idle');
  private readonly filterState = signal<TaskFilters>({ text: '', category: null, date: null });
  private readonly todayKey = signal(today());
  private loading?: Promise<void>;

  readonly tasks = this.items.asReadonly();
  readonly status = this.state.asReadonly();
  readonly filters = this.filterState.asReadonly();
  readonly today = this.todayKey.asReadonly();
  readonly hasTasks = computed(() => this.items().length > 0);

  readonly visibleTasks = computed(() => {
    const { text, category, date } = this.filterState();
    const q = normalize(text);
    return this.items().filter(
      (t) =>
        (category === null || t.category === category) &&
        (date === null || t.date === date) &&
        (!q || normalize(t.title).includes(q)),
    );
  });

  readonly groupedTasks = computed(() => groupByDay(this.visibleTasks(), this.todayKey()));

  /** Número de tareas por categoría, en una sola pasada. */
  readonly countByCategory = computed(() => {
    const counts = new Map<string, number>();
    for (const t of this.items()) {
      if (t.category !== null) counts.set(t.category, (counts.get(t.category) ?? 0) + 1);
    }
    return counts;
  });

  load(): Promise<void> {
    this.loading ??= this.doLoad();
    return this.loading;
  }

  /** "Hoy" se recalcula al volver a la pantalla, por si cambió el día. */
  refreshToday(): void {
    this.todayKey.set(today());
  }

  add(input: NewTask): Task | null {
    const title = input.title.trim();
    if (!title) return null;
    const category = input.category ? this.categoryStore.ensure(input.category) : null;
    this.categoryStore.markUsed(category);
    const task: Task = {
      id: crypto.randomUUID(),
      title,
      date: input.date,
      category,
      completed: false,
      createdAt: Date.now(),
    };
    this.update((list) => [...list, task]);
    return task;
  }

  toggle(id: string): void {
    this.update((list) => list.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }

  remove(id: string): void {
    this.update((list) => list.filter((t) => t.id !== id));
  }

  setFilters(patch: Partial<TaskFilters>): void {
    this.filterState.update((f) => ({ ...f, ...patch }));
  }

  /** Renombra la categoría y sus tareas. Devuelve false si el nombre está vacío o ya existe. */
  renameCategory(from: string, to: string): boolean {
    const name = this.categoryStore.rename(from, to);
    if (name === null) return false;
    this.update((list) => list.map((t) => (t.category === from ? { ...t, category: name } : t)));
    if (this.filterState().category === from) this.setFilters({ category: name });
    return true;
  }

  /** reassignTo === undefined → borra las tareas de la categoría; string | null → las mueve. */
  deleteCategory(name: string, reassignTo?: string | null): void {
    this.update((list) =>
      reassignTo === undefined
        ? list.filter((t) => t.category !== name)
        : list.map((t) => (t.category === name ? { ...t, category: reassignTo } : t)),
    );
    this.categoryStore.remove(name);
    if (this.filterState().category === name) this.setFilters({ category: null });
  }

  private async doLoad(): Promise<void> {
    this.state.set('loading');
    const [tasks] = await Promise.all([this.repo.load(), this.categoryStore.load()]);
    this.items.set(tasks);
    this.state.set('ready');
  }

  private update(fn: (list: Task[]) => Task[]): void {
    this.items.update(fn);
    void this.repo.save(this.items());
  }
}

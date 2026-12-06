# Plantillas por capa

Puntos de partida para cada pieza. Las reglas de negocio completas están en el skill `funcionalidades`; el aspecto de los componentes, en `sistema-diseno`.

## core/storage/storage.service.ts

Requiere `npm i @ionic/storage`.

```ts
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
```

## features/tasks/data-access/task.model.ts

```ts
export interface Task {
  readonly id: string;
  readonly title: string;
  readonly date: string; // YYYY-MM-DD, hora local
  readonly category: string | null; // nombre de la categoría (es su clave única)
  readonly completed: boolean;
  readonly createdAt: number; // epoch ms, para ordenar dentro del día
}

export interface NewTask {
  readonly title: string;
  readonly date: string;
  readonly category: string | null;
}

export interface TaskFilters {
  readonly text: string;
  readonly category: string | null;
  readonly date: string | null;
}
```

## features/tasks/data-access/task.repository.ts

```ts
import { Injectable, inject } from '@angular/core';

import { StorageService } from '../../../core/storage/storage.service';

import type { Task } from './task.model';

const KEY = 'nequiando.tasks';

@Injectable({ providedIn: 'root' })
export class TaskRepository {
  private readonly storage = inject(StorageService);

  load(): Promise<Task[]> {
    return this.storage.get<Task[]>(KEY, []);
  }

  save(tasks: readonly Task[]): Promise<void> {
    return this.storage.set(KEY, tasks);
  }
}
```

## features/categories/data-access/category.store.ts

No conoce las tareas. Las operaciones que tocan tareas las orquesta `TaskStore`.

```ts
import { Injectable, computed, inject, signal } from '@angular/core';

import { normalize } from '../../../shared/utils/text';

import { CategoryRepository } from './category.repository';

@Injectable({ providedIn: 'root' })
export class CategoryStore {
  private readonly repo = inject(CategoryRepository);
  private readonly names = signal<string[]>([]);
  private readonly last = signal<string | null>(null);
  private readonly state = signal<'idle' | 'loading' | 'ready'>('idle');

  readonly categories = computed(() => [...this.names()].sort((a, b) => a.localeCompare(b, 'es')));
  readonly lastUsed = this.last.asReadonly();
  readonly status = this.state.asReadonly();

  async load(): Promise<void> {
    if (this.state() !== 'idle') return;
    this.state.set('loading');
    const { names, last } = await this.repo.load();
    this.names.set(names);
    this.last.set(last);
    this.state.set('ready');
  }

  /** Devuelve el nombre existente si ya hay uno equivalente (sin distinguir mayúsculas ni tildes). */
  ensure(raw: string): string | null {
    const name = raw.trim();
    if (!name) return null;
    const existing = this.find(name);
    if (existing) return existing;
    this.names.update((list) => [...list, name]);
    void this.repo.saveNames(this.names());
    return name;
  }

  find(name: string): string | undefined {
    return this.names().find((n) => normalize(n) === normalize(name));
  }

  rename(from: string, to: string): void { /* valida unicidad, reemplaza en la lista y en lastUsed */ }
  remove(name: string): void { /* quita de la lista; limpia lastUsed si coincide */ }
  markUsed(name: string | null): void { /* actualiza lastUsed y lo persiste */ }
}
```

## features/tasks/data-access/task.store.ts

```ts
import { Injectable, computed, inject, signal } from '@angular/core';

import { CategoryStore } from '../../categories/data-access/category.store';
import { normalize } from '../../../shared/utils/text';

import { groupByDay } from './task-grouping';
import type { NewTask, Task, TaskFilters } from './task.model';
import { TaskRepository } from './task.repository';

@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly repo = inject(TaskRepository);
  private readonly categoryStore = inject(CategoryStore);
  private readonly items = signal<Task[]>([]);
  private readonly state = signal<'idle' | 'loading' | 'ready'>('idle');
  private readonly filterState = signal<TaskFilters>({ text: '', category: null, date: null });

  readonly tasks = this.items.asReadonly();
  readonly status = this.state.asReadonly();
  readonly filters = this.filterState.asReadonly();
  readonly hasTasks = computed(() => this.items().length > 0);
  readonly visibleTasks = computed(() => {
    const { text, category, date } = this.filterState();
    const q = normalize(text);
    return this.items().filter(
      (t) =>
        (!q || normalize(t.title).includes(q)) &&
        (category === null || t.category === category) &&
        (date === null || t.date === date),
    );
  });
  readonly groupedTasks = computed(() => groupByDay(this.visibleTasks()));

  async load(): Promise<void> {
    if (this.state() !== 'idle') return;
    this.state.set('loading');
    await this.categoryStore.load();
    this.items.set(await this.repo.load());
    this.state.set('ready');
  }

  add(input: NewTask): void {
    const title = input.title.trim();
    if (!title) return;
    const category = input.category ? this.categoryStore.ensure(input.category) : null;
    this.categoryStore.markUsed(category);
    this.update((list) => [
      ...list,
      { id: crypto.randomUUID(), title, date: input.date, category, completed: false, createdAt: Date.now() },
    ]);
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

  countByCategory(name: string): number {
    return this.items().filter((t) => t.category === name).length;
  }

  renameCategory(from: string, to: string): void {
    this.categoryStore.rename(from, to);
    this.update((list) => list.map((t) => (t.category === from ? { ...t, category: to } : t)));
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

  private update(fn: (list: Task[]) => Task[]): void {
    this.items.update(fn);
    void this.repo.save(this.items());
  }
}
```

## features/tasks/data-access/task-grouping.ts

Función pura: orden y etiquetas definidos en `funcionalidades`.

```ts
import { addDays, formatDayMonthYear, today } from '../../../shared/utils/date';

import type { Task } from './task.model';

export interface TaskGroup {
  readonly key: string; // 'old' | 'today' | 'tomorrow' | YYYY-MM-DD
  readonly label: string; // 'Antiguas' | 'Hoy' | 'Mañana' | 'DD/MM/AAAA'
  readonly tasks: readonly Task[];
}

export function groupByDay(tasks: readonly Task[], now = today()): TaskGroup[] {
  const tomorrow = addDays(now, 1);
  const buckets = new Map<string, Task[]>();
  for (const task of tasks) {
    const key = task.date < now ? 'old' : task.date === now ? 'today' : task.date === tomorrow ? 'tomorrow' : task.date;
    buckets.set(key, [...(buckets.get(key) ?? []), task]);
  }
  const rank = (k: string) => (k === 'old' ? '0' : k === 'today' ? '1' : k === 'tomorrow' ? '2' : `3${k}`);
  const label = (k: string) =>
    k === 'old' ? 'Antiguas' : k === 'today' ? 'Hoy' : k === 'tomorrow' ? 'Mañana' : formatDayMonthYear(k);
  return [...buckets.entries()]
    .sort(([a], [b]) => rank(a).localeCompare(rank(b)))
    .map(([key, list]) => ({ key, label: label(key), tasks: [...list].sort((a, b) => a.createdAt - b.createdAt) }));
}
```

## features/tasks/ui/task-item/task-item.component.ts (dumb)

```ts
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IonItemOption, IonItemOptions, IonItemSliding } from '@ionic/angular';

import { AppCheckboxComponent } from '../../../../shared/ui/app-checkbox/app-checkbox.component';
import { AppListItemComponent } from '../../../../shared/ui/app-list-item/app-list-item.component';
import type { Task } from '../../data-access/task.model';

@Component({
  selector: 'app-task-item',
  templateUrl: 'task-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonItemSliding, IonItemOptions, IonItemOption, AppListItemComponent, AppCheckboxComponent],
})
export class TaskItemComponent {
  readonly task = input.required<Task>();
  readonly toggled = output<string>();
  readonly removed = output<string>();
}
```

```html
<!-- Deslizar de derecha a izquierda revela las opciones del lado "end" -->
<ion-item-sliding>
  <ion-item-options side="end" (ionSwipe)="removed.emit(task().id)">
    <ion-item-option color="danger" expandable (click)="removed.emit(task().id)">Eliminar</ion-item-option>
  </ion-item-options>

  <app-list-item>
    <span [class.line-through]="task().completed">{{ task().title }}</span>
    @if (task().category; as category) {
      <span slot="subtitle">{{ category }}</span>
    }
    <app-checkbox slot="end" [checked]="task().completed" [label]="'Completar ' + task().title" (checkedChange)="toggled.emit(task().id)" />
  </app-list-item>
</ion-item-sliding>
```

## features/tasks/pages/tasks/tasks.page.ts (smart)

```ts
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IonContent, IonHeader, IonSpinner, IonToolbar } from '@ionic/angular';

import { CategoryStore } from '../../../categories/data-access/category.store';
import { TaskStore } from '../../data-access/task.store';
import { TaskFiltersComponent } from '../../ui/task-filters/task-filters.component';
import { TaskListComponent } from '../../ui/task-list/task-list.component';

@Component({
  selector: 'app-tasks',
  templateUrl: 'tasks.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonHeader, IonToolbar, IonContent, IonSpinner, TaskFiltersComponent, TaskListComponent],
})
export class TasksPage {
  protected readonly tasks = inject(TaskStore);
  protected readonly categories = inject(CategoryStore);

  constructor() {
    void this.tasks.load();
  }
}
```

```html
<ion-header class="ion-no-border">
  <ion-toolbar>
    <h1 class="px-4 text-2xl font-bold text-nequi-ink">Tus tareas</h1>
    <app-task-filters
      [filters]="tasks.filters()"
      [categories]="categories.categories()"
      (filtersChange)="tasks.setFilters($event)" />
  </ion-toolbar>
</ion-header>

<ion-content>
  @if (tasks.status() !== 'ready') {
    <div class="flex justify-center p-8"><ion-spinner name="crescent" /></div>
  } @else {
    <app-task-list
      [groups]="tasks.groupedTasks()"
      [hasTasks]="tasks.hasTasks()"
      (toggled)="tasks.toggle($event)"
      (removed)="tasks.remove($event)" />
  }
</ion-content>
```

## Rutas

`features/tasks/tasks.routes.ts`:

```ts
import type { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/tasks/tasks.page').then((m) => m.TasksPage) },
];

export const newTaskRoute: Routes = [
  { path: '', loadComponent: () => import('./pages/new-task/new-task.page').then((m) => m.NewTaskPage) },
];
```

`app.routes.ts`:

```ts
import type { Routes } from '@angular/router';

export const routes: Routes = [
  // Va antes del shell para que tape la barra de tabs
  { path: 'tareas/nueva', loadChildren: () => import('./features/tasks/tasks.routes').then((m) => m.newTaskRoute) },
  { path: '', loadChildren: () => import('./shell/shell.routes').then((m) => m.routes) },
];
```

`shell/shell.routes.ts`:

```ts
import type { Routes } from '@angular/router';

import { ShellPage } from './shell.page';

export const routes: Routes = [
  {
    path: '',
    component: ShellPage,
    children: [
      { path: 'tareas', loadChildren: () => import('../features/tasks/tasks.routes').then((m) => m.routes) },
      { path: 'categorias', loadChildren: () => import('../features/categories/categories.routes').then((m) => m.routes) },
      { path: '', redirectTo: 'tareas', pathMatch: 'full' },
    ],
  },
];
```

## Spec de store con storage falso

```ts
import { TestBed } from '@angular/core/testing';

import { StorageService } from '../../../core/storage/storage.service';

import { TaskStore } from './task.store';

class MemoryStorage {
  private data = new Map<string, unknown>();
  async get<T>(key: string, fallback: T): Promise<T> {
    return (this.data.get(key) as T) ?? fallback;
  }
  async set<T>(key: string, value: T): Promise<void> {
    this.data.set(key, value);
  }
}

describe('TaskStore', () => {
  let store: TaskStore;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [{ provide: StorageService, useClass: MemoryStorage }] });
    store = TestBed.inject(TaskStore);
    await store.load();
  });

  it('ignora títulos vacíos', () => {
    store.add({ title: '  ', date: '2026-12-05', category: null });
    expect(store.tasks()).toEqual([]);
  });

  it('reasigna las tareas al eliminar una categoría', () => {
    store.add({ title: 'A', date: '2026-12-05', category: 'Casa' });
    store.deleteCategory('Casa', 'Trabajo');
    expect(store.tasks()[0].category).toBe('Trabajo');
  });
});
```

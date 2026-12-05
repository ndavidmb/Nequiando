# Plantillas por capa

Ejemplos con la feature `tasks`. Para `categories` cambia nombres y campos.

## core/storage/storage.service.ts

```ts
import { Injectable } from '@angular/core';

/** Única puerta a la persistencia. Hoy usa localStorage; se puede cambiar sin tocar las features. */
@Injectable({ providedIn: 'root' })
export class StorageService {
  read<T>(key: string, fallback: T): T {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  write<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }
}
```

## features/tasks/data-access/task.model.ts

```ts
export interface Task {
  readonly id: string;
  readonly title: string;
  readonly completed: boolean;
  readonly categoryId: string | null;
  readonly createdAt: string; // ISO 8601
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

  load(): Task[] {
    return this.storage.read<Task[]>(KEY, []);
  }

  save(tasks: readonly Task[]): void {
    this.storage.write(KEY, tasks);
  }
}
```

## features/tasks/data-access/task.store.ts

```ts
import { Injectable, computed, inject, signal } from '@angular/core';

import type { Task } from './task.model';
import { TaskRepository } from './task.repository';

@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly repo = inject(TaskRepository);
  private readonly state = signal<Task[]>(this.repo.load());
  private readonly categoryFilter = signal<string | null>(null);

  readonly tasks = this.state.asReadonly();
  readonly selectedCategory = this.categoryFilter.asReadonly();
  readonly visibleTasks = computed(() => {
    const categoryId = this.categoryFilter();
    return categoryId === null ? this.state() : this.state().filter((t) => t.categoryId === categoryId);
  });

  add(title: string, categoryId: string | null = null): void {
    const clean = title.trim();
    if (!clean) return;
    this.update((tasks) => [
      ...tasks,
      { id: crypto.randomUUID(), title: clean, completed: false, categoryId, createdAt: new Date().toISOString() },
    ]);
  }

  toggle(id: string): void {
    this.update((tasks) => tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }

  remove(id: string): void {
    this.update((tasks) => tasks.filter((t) => t.id !== id));
  }

  filterByCategory(categoryId: string | null): void {
    this.categoryFilter.set(categoryId);
  }

  private update(fn: (tasks: Task[]) => Task[]): void {
    this.state.update(fn);
    this.repo.save(this.state());
  }
}
```

## features/tasks/ui/task-item/task-item.component.ts

Presentacional: sin `inject()` de stores.

```ts
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IonCheckbox, IonItem, IonLabel } from '@ionic/angular';

import type { Task } from '../../data-access/task.model';

@Component({
  selector: 'app-task-item',
  templateUrl: 'task-item.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonItem, IonLabel, IonCheckbox],
})
export class TaskItemComponent {
  readonly task = input.required<Task>();
  readonly toggled = output<string>();
  readonly removed = output<string>();
}
```

## features/tasks/pages/tasks/tasks.page.ts

```ts
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IonContent, IonHeader, IonList, IonTitle, IonToolbar } from '@ionic/angular';

import { TaskStore } from '../../data-access/task.store';
import { TaskItemComponent } from '../../ui/task-item/task-item.component';

@Component({
  selector: 'app-tasks',
  templateUrl: 'tasks.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonList, TaskItemComponent],
})
export class TasksPage {
  protected readonly store = inject(TaskStore);
}
```

```html
<ion-list>
  @for (task of store.visibleTasks(); track task.id) {
    <app-task-item [task]="task" (toggled)="store.toggle($event)" (removed)="store.remove($event)" />
  } @empty {
    <p class="p-4 text-center text-sm opacity-70">No hay tareas todavía.</p>
  }
</ion-list>
```

## features/tasks/tasks.routes.ts y montaje en tabs

```ts
import type { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/tasks/tasks.page').then((m) => m.TasksPage) },
];
```

En `tabs/tabs.routes.ts`, dentro de `children`:

```ts
{ path: 'tasks', loadChildren: () => import('../features/tasks/tasks.routes').then((m) => m.routes) },
```

Actualiza también el `tab` del `ion-tab-button` y los `redirectTo`.

## features/tasks/data-access/task.store.spec.ts

```ts
import { TestBed } from '@angular/core/testing';

import { TaskStore } from './task.store';

describe('TaskStore', () => {
  let store: TaskStore;

  beforeEach(() => {
    localStorage.clear();
    store = TestBed.inject(TaskStore);
  });

  it('agrega una tarea ignorando títulos vacíos', () => {
    store.add('  ');
    store.add('Comprar pan');
    expect(store.tasks().map((t) => t.title)).toEqual(['Comprar pan']);
  });

  it('filtra por categoría', () => {
    store.add('A', 'cat-1');
    store.add('B', 'cat-2');
    store.filterByCategory('cat-1');
    expect(store.visibleTasks().map((t) => t.title)).toEqual(['A']);
  });
});
```

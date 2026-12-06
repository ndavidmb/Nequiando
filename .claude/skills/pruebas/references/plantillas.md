# Plantillas de pruebas

Puntos de partida. La API de los stores sigue las plantillas de `arquitectura` (`references/plantillas.md`); si esa API cambia, actualiza también estas plantillas.

## src/testing/ (utilidades compartidas de unitarias)

Carpeta para los dobles y constructores de datos. Solo la importan archivos `*.spec.ts`.

### src/testing/memory-storage.ts

```ts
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
```

`structuredClone` evita que el store y el storage compartan referencias: si no, una mutación accidental del estado pasaría la prueba de persistencia sin haber guardado.

### src/testing/task-builders.ts

```ts
import type { Task } from '../app/features/tasks/data-access/task.model';

let seq = 0;

/** Tarea con valores por defecto; sobrescribe solo lo que importa en la prueba. */
export function aTask(overrides: Partial<Task> = {}): Task {
  seq += 1;
  return {
    id: `task-${seq}`,
    title: `Tarea ${seq}`,
    date: '2026-12-05',
    category: null,
    completed: false,
    createdAt: seq,
    ...overrides,
  };
}

/** n tareas repartidas en 30 días y 5 categorías, para pruebas de volumen. */
export function manyTasks(n: number, start = '2026-11-20'): Task[] {
  const base = new Date(`${start}T00:00:00`);
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(base);
    d.setDate(base.getDate() + (i % 30));
    const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return aTask({ title: `Tarea ${i}`, date, category: `Cat ${i % 5}`, createdAt: i });
  });
}
```

## Spec de TaskStore (casos 1, 2, 3, 5, 6 y 7)

`features/tasks/data-access/task.store.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';

import { StorageService } from '../../../core/storage/storage.service';
import { MemoryStorage, flush } from '../../../../testing/memory-storage';
import { aTask } from '../../../../testing/task-builders';
import { CategoryStore } from '../../categories/data-access/category.store';

import { TaskStore } from './task.store';

describe('TaskStore', () => {
  let storage: MemoryStorage;
  let store: TaskStore;
  let categories: CategoryStore;

  /** Arranca el store con datos ya persistidos. */
  async function setup(seed: { tasks?: unknown[]; categories?: string[] } = {}) {
    storage = new MemoryStorage();
    if (seed.tasks) storage.data.set('nequiando.tasks', seed.tasks);
    if (seed.categories) storage.data.set('nequiando.categories', seed.categories);
    TestBed.configureTestingModule({ providers: [{ provide: StorageService, useValue: storage }] });
    store = TestBed.inject(TaskStore);
    categories = TestBed.inject(CategoryStore);
    await store.load();
  }

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 5, 9, 0));
  });

  afterEach(() => vi.useRealTimers());

  describe('add (caso 1: creación de tareas)', () => {
    beforeEach(() => setup());

    it('ignora un título de solo espacios', () => {
      store.add({ title: '   ', date: '2026-12-05', category: null });

      expect(store.tasks()).toEqual([]);
    });

    it('recorta los espacios del título', () => {
      store.add({ title: '  Comprar pan  ', date: '2026-12-05', category: null });

      expect(store.tasks()[0].title).toBe('Comprar pan');
    });

    it('crea la categoría si no existe y la marca como última usada', () => {
      store.add({ title: 'Pagar arriendo', date: '2026-12-05', category: 'Casa' });

      expect(categories.categories()).toEqual(['Casa']);
      expect(categories.lastUsed()).toBe('Casa');
    });

    it('persiste la tarea', async () => {
      store.add({ title: 'Comprar pan', date: '2026-12-05', category: null });
      await flush();

      expect(storage.data.get('nequiando.tasks')).toEqual([expect.objectContaining({ title: 'Comprar pan', completed: false })]);
    });
  });

  describe('remove (caso 2: eliminación de una tarea)', () => {
    it('quita solo la tarea indicada y persiste', async () => {
      await setup({ tasks: [aTask({ id: 'a' }), aTask({ id: 'b' })] });

      store.remove('a');
      await flush();

      expect(store.tasks().map((t) => t.id)).toEqual(['b']);
      expect(storage.data.get('nequiando.tasks')).toEqual([expect.objectContaining({ id: 'b' })]);
    });
  });

  describe('toggle (caso 3: marcar como completada)', () => {
    beforeEach(() => setup({ tasks: [aTask({ id: 'a' })] }));

    it('marca la tarea como completada', () => {
      store.toggle('a');

      expect(store.tasks()[0].completed).toBe(true);
    });

    it('permite desmarcarla', () => {
      store.toggle('a');
      store.toggle('a');

      expect(store.tasks()[0].completed).toBe(false);
    });

    it('la tarea completada se queda en su grupo', () => {
      store.toggle('a');

      expect(store.groupedTasks()[0].tasks.map((t) => t.id)).toEqual(['a']);
    });
  });

  describe('deleteCategory', () => {
    beforeEach(() =>
      setup({
        categories: ['Casa', 'Trabajo'],
        tasks: [aTask({ id: 'a', category: 'Casa' }), aTask({ id: 'b', category: 'Trabajo' })],
      }),
    );

    it('mueve las tareas a otra categoría (caso 5)', () => {
      store.deleteCategory('Casa', 'Trabajo');

      expect(store.tasks().map((t) => t.category)).toEqual(['Trabajo', 'Trabajo']);
      expect(categories.categories()).toEqual(['Trabajo']);
    });

    it('mueve las tareas a "Sin categoría" cuando el destino es null (caso 5)', () => {
      store.deleteCategory('Casa', null);

      expect(store.tasks().find((t) => t.id === 'a')?.category).toBeNull();
    });

    it('elimina la categoría y solo sus tareas (caso 6)', () => {
      store.deleteCategory('Casa');

      expect(store.tasks().map((t) => t.id)).toEqual(['b']);
      expect(categories.categories()).toEqual(['Trabajo']);
    });

    it('vuelve el filtro a "Todas" si la categoría era el filtro activo', () => {
      store.setFilters({ category: 'Casa' });

      store.deleteCategory('Casa');

      expect(store.filters().category).toBeNull();
    });
  });

  describe('filtro por categoría (caso 7)', () => {
    beforeEach(() =>
      setup({
        categories: ['Casa', 'Trabajo'],
        tasks: [
          aTask({ id: 'a', title: 'Lavar loza', category: 'Casa' }),
          aTask({ id: 'b', title: 'Informe', category: 'Trabajo' }),
          aTask({ id: 'c', title: 'Lavar carro', category: 'Casa' }),
        ],
      }),
    );

    it('muestra solo las tareas de la categoría elegida', () => {
      store.setFilters({ category: 'Casa' });

      expect(store.visibleTasks().map((t) => t.id)).toEqual(['a', 'c']);
    });

    it('muestra todas con "Todas"', () => {
      store.setFilters({ category: 'Casa' });

      store.setFilters({ category: null });

      expect(store.visibleTasks()).toHaveLength(3);
    });

    it('se combina con el filtro de texto', () => {
      store.setFilters({ category: 'Casa', text: 'carro' });

      expect(store.visibleTasks().map((t) => t.id)).toEqual(['c']);
    });
  });
});
```

## Spec de CategoryStore (caso 4)

`features/categories/data-access/category.store.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';

import { StorageService } from '../../../core/storage/storage.service';
import { MemoryStorage, flush } from '../../../../testing/memory-storage';

import { CategoryStore } from './category.store';

describe('CategoryStore', () => {
  let storage: MemoryStorage;
  let store: CategoryStore;

  beforeEach(async () => {
    storage = new MemoryStorage();
    storage.data.set('nequiando.categories', ['Café']);
    TestBed.configureTestingModule({ providers: [{ provide: StorageService, useValue: storage }] });
    store = TestBed.inject(CategoryStore);
    await store.load();
  });

  describe('ensure (caso 4: creación de una categoría)', () => {
    it('crea la categoría con el texto recortado y la persiste', async () => {
      const name = store.ensure('  Casa ');
      await flush();

      expect(name).toBe('Casa');
      expect(storage.data.get('nequiando.categories')).toEqual(['Café', 'Casa']);
    });

    it('reutiliza «Café» cuando se escribe «cafe»', () => {
      const name = store.ensure('cafe');

      expect(name).toBe('Café');
      expect(store.categories()).toEqual(['Café']);
    });

    it('devuelve null con un texto vacío', () => {
      expect(store.ensure('   ')).toBeNull();
    });
  });

  it('ordena las categorías alfabéticamente', () => {
    store.ensure('Banco');

    expect(store.categories()).toEqual(['Banco', 'Café']);
  });
});
```

## Spec de función pura (agrupación por día)

`features/tasks/data-access/task-grouping.spec.ts`

```ts
import { aTask, manyTasks } from '../../../../testing/task-builders';

import { groupByDay } from './task-grouping';

const NOW = '2026-12-05';

describe('groupByDay', () => {
  it('ordena Antiguas, Hoy, Mañana y luego las fechas futuras', () => {
    const tasks = [
      aTask({ date: '2026-12-20' }),
      aTask({ date: '2026-12-06' }),
      aTask({ date: '2026-12-01' }),
      aTask({ date: '2026-12-05' }),
    ];

    expect(groupByDay(tasks, NOW).map((g) => g.label)).toEqual(['Antiguas', 'Hoy', 'Mañana', '20/12/2026']);
  });

  it('omite los grupos vacíos', () => {
    expect(groupByDay([aTask({ date: NOW })], NOW).map((g) => g.label)).toEqual(['Hoy']);
  });

  it('ordena por creación dentro de cada grupo', () => {
    const tasks = [aTask({ id: 'b', createdAt: 2 }), aTask({ id: 'a', createdAt: 1 })];

    expect(groupByDay(tasks, NOW)[0].tasks.map((t) => t.id)).toEqual(['a', 'b']);
  });

  it('agrupa 10.000 tareas sin perder ninguna', () => {
    const tasks = manyTasks(10_000);

    const groups = groupByDay(tasks, NOW);

    expect(groups.reduce((sum, g) => sum + g.tasks.length, 0)).toBe(10_000);
    expect(groups[0].label).toBe('Antiguas');
  });
});
```

## Spec de dumb component (Testing Library)

`features/tasks/ui/task-item/task-item.component.spec.ts`

```ts
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { aTask } from '../../../../../testing/task-builders';

import { TaskItemComponent } from './task-item.component';

describe('TaskItemComponent', () => {
  async function setup(overrides = {}) {
    const toggled = vi.fn();
    const task = aTask({ id: 'a', title: 'Comprar pan', ...overrides });
    await render(TaskItemComponent, { inputs: { task }, on: { toggled } });
    return { toggled, user: userEvent.setup() };
  }

  it('muestra el título de la tarea', async () => {
    await setup();

    expect(screen.getByText('Comprar pan')).toBeInTheDocument();
  });

  it('avisa con el id cuando el usuario completa la tarea', async () => {
    const { toggled, user } = await setup();

    await user.click(screen.getByRole('checkbox', { name: 'Completar «Comprar pan»' }));

    expect(toggled).toHaveBeenCalledWith('a');
  });

  it('ofrece marcarla como pendiente cuando ya está completada', async () => {
    await setup({ completed: true });

    expect(screen.getByRole('checkbox', { name: 'Marcar «Comprar pan» como pendiente' })).toBeChecked();
  });
});
```

Si `getByRole('checkbox')` no encuentra el elemento en jsdom, el arreglo va en `AppCheckboxComponent` (exponer `role="checkbox"`, `aria-checked` y `aria-label`), no en la prueba.

## Spec de page (Testing Library)

`features/tasks/pages/tasks/tasks.page.spec.ts`

```ts
import { provideRouter } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { StorageService } from '../../../../core/storage/storage.service';
import { MemoryStorage } from '../../../../../testing/memory-storage';
import { aTask } from '../../../../../testing/task-builders';

import { TasksPage } from './tasks.page';

describe('TasksPage', () => {
  async function setup(tasks = [aTask({ title: 'Pagar arriendo', category: 'Casa' }), aTask({ title: 'Informe', category: 'Trabajo' })]) {
    const storage = new MemoryStorage();
    storage.data.set('nequiando.tasks', tasks);
    storage.data.set('nequiando.categories', ['Casa', 'Trabajo']);
    await render(TasksPage, {
      providers: [
        provideRouter([]),
        { provide: StorageService, useValue: storage },
        { provide: ToastController, useValue: { create: vi.fn().mockResolvedValue({ present: vi.fn() }) } },
      ],
    });
    return { user: userEvent.setup() };
  }

  it('muestra el vacío cuando no hay tareas', async () => {
    await setup([]);

    expect(await screen.findByText('Debes agregar una tarea para comenzar')).toBeInTheDocument();
  });

  it('muestra solo las tareas de la categoría elegida', async () => {
    const { user } = await setup();
    await screen.findByText('Pagar arriendo');

    await user.click(screen.getByRole('button', { name: 'Casa' }));

    expect(screen.getByText('Pagar arriendo')).toBeInTheDocument();
    expect(screen.queryByText('Informe')).not.toBeInTheDocument();
  });
});
```

## e2e/helpers.ts

```ts
import { expect, type Locator, type Page } from '@playwright/test';

/** Crea una tarea por la UI desde la lista. La fecha queda en Hoy. */
export async function createTask(page: Page, title: string, category?: string): Promise<void> {
  await page.getByRole('button', { name: 'Crear tarea' }).click();
  await page.getByLabel('¿Qué tienes pendiente?').fill(title);
  if (category !== undefined) {
    const field = page.getByLabel('Categoría (opcional)');
    await field.fill(category);
  }
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('¡Listo! Tu tarea quedó guardada')).toBeVisible();
}

/** Fila de una tarea o categoría por su texto visible. */
export function row(page: Page, text: string): Locator {
  return page.locator('ion-item-sliding').filter({ hasText: text });
}

/** Desliza una fila de derecha a izquierda para mostrar sus opciones (ver e2e/helpers.ts: usa toques por CDP). */
export async function swipeLeft(page: Page, target: Locator): Promise<void> {
  const box = await target.boundingBox();
  if (!box) throw new Error('La fila no está visible');
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * 0.7, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.3, y, { steps: 10 });
  await page.mouse.up();
}

/** Mantiene presionado un elemento (para renombrar una categoría). */
export async function longPress(page: Page, target: Locator, ms = 700): Promise<void> {
  const box = await target.boundingBox();
  if (!box) throw new Error('El elemento no está visible');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}
```

Si `swipeLeft` no abre las opciones, revisa el `side` de `ion-item-options` (deslizar de derecha a izquierda muestra las de `side="end"`) y prueba con más `steps` antes de cambiar la distancia.

## e2e/tasks.spec.ts (casos 1, 2 y 3)

```ts
import { expect, test } from '@playwright/test';

import { createTask, row, swipeLeft } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/tareas');
  await expect(page.getByText('Debes agregar una tarea para comenzar')).toBeVisible();
});

test('crea una tarea y la muestra en Hoy', async ({ page }) => {
  await createTask(page, 'Comprar pan');

  await expect(page.getByText('Hoy')).toBeVisible();
  await expect(row(page, 'Comprar pan')).toBeVisible();
});

test('elimina una tarea al deslizarla', async ({ page }) => {
  await createTask(page, 'Comprar pan');

  await swipeLeft(page, row(page, 'Comprar pan'));
  await page.getByRole('button', { name: 'Eliminar' }).click();

  await expect(page.getByText('Tarea eliminada')).toBeVisible();
  await expect(row(page, 'Comprar pan')).toHaveCount(0);
});

test('marca y desmarca una tarea como completada', async ({ page }) => {
  await createTask(page, 'Comprar pan');

  await page.getByRole('checkbox', { name: 'Completar «Comprar pan»' }).click();
  await expect(page.getByRole('checkbox', { name: 'Marcar «Comprar pan» como pendiente' })).toBeChecked();

  await page.getByRole('checkbox', { name: 'Marcar «Comprar pan» como pendiente' }).click();
  await expect(page.getByRole('checkbox', { name: 'Completar «Comprar pan»' })).not.toBeChecked();
});
```

## e2e/categories.spec.ts (casos 4, 5 y 6)

```ts
import { expect, test } from '@playwright/test';

import { createTask, row, swipeLeft } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/tareas');
  await createTask(page, 'Pagar arriendo', 'Casa');
  await createTask(page, 'Lavar loza', 'Casa');
  await createTask(page, 'Informe', 'Trabajo');
});

test('crea la categoría al guardar una tarea', async ({ page }) => {
  await page.getByRole('tab', { name: 'Categorías' }).click();

  await expect(row(page, 'Casa')).toContainText('2 tareas');
  await expect(row(page, 'Trabajo')).toContainText('1 tarea');
});

test('elimina una categoría pasando sus tareas a otra', async ({ page }) => {
  await page.getByRole('tab', { name: 'Categorías' }).click();
  await swipeLeft(page, row(page, 'Casa'));
  await page.getByRole('button', { name: 'Eliminar' }).click();

  await expect(page.getByText('«Casa» tiene 2 tareas')).toBeVisible();
  await page.getByText('Pasarlas a otra categoría').click();
  await page.getByLabel('¿A qué categoría las pasamos?').click();
  await page.getByRole('radio', { name: 'Trabajo' }).click();
  await page.getByRole('button', { name: 'Eliminar categoría' }).click();

  await expect(page.getByText('Categoría eliminada')).toBeVisible();
  await expect(row(page, 'Casa')).toHaveCount(0);
  await expect(row(page, 'Trabajo')).toContainText('3 tareas');
});

test('elimina una categoría junto con sus tareas', async ({ page }) => {
  await page.getByRole('tab', { name: 'Categorías' }).click();
  await swipeLeft(page, row(page, 'Casa'));
  await page.getByRole('button', { name: 'Eliminar' }).click();
  await page.getByText('Eliminarlas también').click();
  await page.getByRole('button', { name: 'Eliminar categoría' }).click();

  await page.getByRole('tab', { name: 'Tareas' }).click();
  await expect(row(page, 'Pagar arriendo')).toHaveCount(0);
  await expect(row(page, 'Lavar loza')).toHaveCount(0);
  await expect(row(page, 'Informe')).toBeVisible();
});
```

El selector de destino (`radio`) depende de cómo se implemente el modal. Ajústalo cuando exista, manteniendo la búsqueda por rol y texto.

## e2e/filters.spec.ts (caso 7)

```ts
import { expect, test } from '@playwright/test';

import { createTask, row } from './helpers';

test('muestra solo las tareas de la categoría elegida', async ({ page }) => {
  await page.goto('/tareas');
  await createTask(page, 'Pagar arriendo', 'Casa');
  await createTask(page, 'Informe', 'Trabajo');

  await page.getByRole('button', { name: 'Casa', exact: true }).click();

  await expect(row(page, 'Pagar arriendo')).toBeVisible();
  await expect(row(page, 'Informe')).toHaveCount(0);

  await page.getByRole('button', { name: 'Todas' }).click();

  await expect(row(page, 'Informe')).toBeVisible();
});
```

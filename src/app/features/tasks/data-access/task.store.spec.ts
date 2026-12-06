import { TestBed } from '@angular/core/testing';

import { MemoryStorage, flush } from '../../../../testing/memory-storage';
import { aTask } from '../../../../testing/task-builders';
import { StorageService } from '../../../core/storage/storage.service';
import { CategoryStore } from '../../categories/data-access/category.store';

import { TaskStore } from './task.store';

describe('TaskStore', () => {
  let storage: MemoryStorage;
  let store: TaskStore;
  let categories: CategoryStore;

  /** Arranca el store con datos ya persistidos. */
  async function setup(seed: { tasks?: unknown[]; categories?: string[]; last?: string } = {}) {
    storage = new MemoryStorage();
    if (seed.tasks) storage.data.set('nequiando.tasks', seed.tasks);
    if (seed.categories) storage.data.set('nequiando.categories', seed.categories);
    if (seed.last) storage.data.set('nequiando.lastCategory', seed.last);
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

  describe('load', () => {
    it('carga las tareas y las categorías guardadas', async () => {
      await setup({ tasks: [aTask({ id: 'a' })], categories: ['Casa'] });

      expect(store.status()).toBe('ready');
      expect(store.tasks().map((t) => t.id)).toEqual(['a']);
      expect(categories.categories()).toEqual(['Casa']);
    });
  });

  describe('add (caso 1: creación de tareas)', () => {
    beforeEach(() => setup({ categories: ['Café'] }));

    it('ignora un título de solo espacios', () => {
      const created = store.add({ title: '   ', date: '2026-12-05', category: null });

      expect(created).toBeNull();
      expect(store.tasks()).toEqual([]);
    });

    it('recorta los espacios del título', () => {
      store.add({ title: '  Comprar pan  ', date: '2026-12-05', category: null });

      expect(store.tasks()[0].title).toBe('Comprar pan');
    });

    it('crea la tarea pendiente con la fecha recibida', () => {
      store.add({ title: 'Comprar pan', date: '2026-12-24', category: null });

      expect(store.tasks()[0]).toEqual(expect.objectContaining({ date: '2026-12-24', completed: false }));
    });

    it('crea la categoría si no existe y la marca como última usada', () => {
      store.add({ title: 'Pagar arriendo', date: '2026-12-05', category: 'Casa' });

      expect(categories.categories()).toEqual(['Café', 'Casa']);
      expect(categories.lastUsed()).toBe('Casa');
    });

    it('reutiliza «Café» cuando se escribe «cafe»', () => {
      store.add({ title: 'Moler', date: '2026-12-05', category: 'cafe' });

      expect(store.tasks()[0].category).toBe('Café');
      expect(categories.categories()).toEqual(['Café']);
    });

    it('limpia la última usada cuando se guarda sin categoría', () => {
      store.add({ title: 'A', date: '2026-12-05', category: 'Casa' });

      store.add({ title: 'B', date: '2026-12-05', category: '  ' });

      expect(store.tasks()[1].category).toBeNull();
      expect(categories.lastUsed()).toBeNull();
    });

    it('persiste la tarea', async () => {
      store.add({ title: 'Comprar pan', date: '2026-12-05', category: null });
      await flush();

      expect(storage.data.get('nequiando.tasks')).toEqual([
        expect.objectContaining({ title: 'Comprar pan', completed: false }),
      ]);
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

    it('marca la tarea como completada y persiste', async () => {
      store.toggle('a');
      await flush();

      expect(store.tasks()[0].completed).toBe(true);
      expect(storage.data.get('nequiando.tasks')).toEqual([expect.objectContaining({ completed: true })]);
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

  describe('countByCategory', () => {
    it('cuenta las tareas de cada categoría', async () => {
      await setup({
        categories: ['Casa', 'Trabajo'],
        tasks: [aTask({ category: 'Casa' }), aTask({ category: 'Casa' }), aTask({ category: null })],
      });

      expect(store.countByCategory().get('Casa')).toBe(2);
      expect(store.countByCategory().get('Trabajo') ?? 0).toBe(0);
    });
  });

  describe('renameCategory', () => {
    beforeEach(() =>
      setup({
        categories: ['Casa', 'Trabajo'],
        last: 'Casa',
        tasks: [aTask({ id: 'a', category: 'Casa' }), aTask({ id: 'b', category: 'Trabajo' })],
      }),
    );

    it('actualiza sus tareas, la última usada y el filtro activo', async () => {
      store.setFilters({ category: 'Casa' });

      const ok = store.renameCategory('Casa', '  Hogar ');
      await flush();

      expect(ok).toBe(true);
      expect(store.tasks().map((t) => t.category)).toEqual(['Hogar', 'Trabajo']);
      expect(categories.categories()).toEqual(['Hogar', 'Trabajo']);
      expect(categories.lastUsed()).toBe('Hogar');
      expect(store.filters().category).toBe('Hogar');
      expect(storage.data.get('nequiando.tasks')).toEqual([
        expect.objectContaining({ category: 'Hogar' }),
        expect.objectContaining({ category: 'Trabajo' }),
      ]);
    });

    it('no cambia nada si el nombre ya existe', () => {
      const ok = store.renameCategory('Casa', 'trabajo');

      expect(ok).toBe(false);
      expect(store.tasks()[0].category).toBe('Casa');
      expect(categories.categories()).toEqual(['Casa', 'Trabajo']);
    });
  });

  describe('deleteCategory', () => {
    beforeEach(() =>
      setup({
        categories: ['Casa', 'Trabajo'],
        last: 'Casa',
        tasks: [aTask({ id: 'a', category: 'Casa' }), aTask({ id: 'b', category: 'Trabajo' })],
      }),
    );

    it('mueve las tareas a otra categoría (caso 5)', async () => {
      store.deleteCategory('Casa', 'Trabajo');
      await flush();

      expect(store.tasks().map((t) => t.category)).toEqual(['Trabajo', 'Trabajo']);
      expect(categories.categories()).toEqual(['Trabajo']);
      expect(storage.data.get('nequiando.categories')).toEqual(['Trabajo']);
    });

    it('mueve las tareas a "Sin categoría" cuando el destino es null (caso 5)', () => {
      store.deleteCategory('Casa', null);

      expect(store.tasks().find((t) => t.id === 'a')?.category).toBeNull();
    });

    it('elimina la categoría y solo sus tareas (caso 6)', async () => {
      store.deleteCategory('Casa');
      await flush();

      expect(store.tasks().map((t) => t.id)).toEqual(['b']);
      expect(categories.categories()).toEqual(['Trabajo']);
      expect(storage.data.get('nequiando.tasks')).toEqual([expect.objectContaining({ id: 'b' })]);
    });

    it('vuelve el filtro a "Todas" si la categoría era el filtro activo', () => {
      store.setFilters({ category: 'Casa' });

      store.deleteCategory('Casa');

      expect(store.filters().category).toBeNull();
    });

    it('limpia la última usada si coincide', () => {
      store.deleteCategory('Casa', 'Trabajo');

      expect(categories.lastUsed()).toBeNull();
    });
  });

  describe('filtros (caso 7 y HU6)', () => {
    beforeEach(() =>
      setup({
        categories: ['Casa', 'Trabajo'],
        tasks: [
          aTask({ id: 'a', title: 'Lavar loza', category: 'Casa', date: '2026-12-05' }),
          aTask({ id: 'b', title: 'Informe', category: 'Trabajo', date: '2026-12-05' }),
          aTask({ id: 'c', title: 'Lavar carro', category: 'Casa', date: '2026-12-06' }),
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

    it('busca sin distinguir mayúsculas ni tildes', () => {
      store.setFilters({ text: 'INFÓRME' });

      expect(store.visibleTasks().map((t) => t.id)).toEqual(['b']);
    });

    it('filtra por un día exacto', () => {
      store.setFilters({ date: '2026-12-06' });

      expect(store.visibleTasks().map((t) => t.id)).toEqual(['c']);
    });
  });

  describe('refreshToday', () => {
    it('recalcula los grupos cuando cambia el día', async () => {
      await setup({ tasks: [aTask({ date: '2026-12-05' })] });
      expect(store.groupedTasks()[0].label).toBe('Hoy');

      vi.setSystemTime(new Date(2026, 11, 6, 8, 0));
      store.refreshToday();

      expect(store.groupedTasks()[0].label).toBe('Antiguas');
    });
  });
});

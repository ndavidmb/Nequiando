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

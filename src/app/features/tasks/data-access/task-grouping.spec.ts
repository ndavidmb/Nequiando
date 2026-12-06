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

  it('junta en Antiguas todas las fechas anteriores a hoy, sin grupo Ayer', () => {
    const tasks = [aTask({ date: '2026-12-04' }), aTask({ date: '2025-01-01' })];

    const groups = groupByDay(tasks, NOW);

    expect(groups).toHaveLength(1);
    expect(groups[0].label).toBe('Antiguas');
    expect(groups[0].tasks).toHaveLength(2);
  });

  it('ordena las fechas futuras de forma ascendente', () => {
    const tasks = [aTask({ date: '2027-01-02' }), aTask({ date: '2026-12-31' }), aTask({ date: '2026-12-10' })];

    expect(groupByDay(tasks, NOW).map((g) => g.label)).toEqual(['10/12/2026', '31/12/2026', '02/01/2027']);
  });

  it('omite los grupos vacíos', () => {
    expect(groupByDay([aTask({ date: NOW })], NOW).map((g) => g.label)).toEqual(['Hoy']);
  });

  it('ordena por creación dentro de cada grupo', () => {
    const tasks = [aTask({ id: 'b', createdAt: 2 }), aTask({ id: 'a', createdAt: 1 })];

    expect(groupByDay(tasks, NOW)[0].tasks.map((t) => t.id)).toEqual(['a', 'b']);
  });

  it('devuelve una lista vacía sin tareas', () => {
    expect(groupByDay([], NOW)).toEqual([]);
  });

  it('agrupa 10.000 tareas sin perder ninguna', () => {
    const tasks = manyTasks(10_000);

    const groups = groupByDay(tasks, NOW);

    expect(groups.reduce((sum, g) => sum + g.tasks.length, 0)).toBe(10_000);
    expect(groups.map((g) => g.label).slice(0, 3)).toEqual(['Antiguas', 'Hoy', 'Mañana']);
    expect(groups).toHaveLength(3 + 13); // 20/11–04/12 en Antiguas; 07/12–19/12 son 13 días futuros;
  });
});

import { render, screen } from '@testing-library/angular';

import { aTask } from '../../../../../testing/task-builders';
import { groupByDay } from '../../data-access/task-grouping';

import { TaskListComponent } from './task-list.component';

describe('TaskListComponent', () => {
  it('pide crear la primera tarea cuando no hay ninguna', async () => {
    await render(TaskListComponent, { inputs: { groups: [], hasTasks: false } });

    expect(screen.getByText('Debes agregar una tarea para comenzar')).toBeInTheDocument();
  });

  it('avisa que ninguna coincide cuando hay tareas pero el filtro no encuentra nada', async () => {
    await render(TaskListComponent, { inputs: { groups: [], hasTasks: true } });

    expect(screen.getByText('No se ha encontrado ninguna tarea')).toBeInTheDocument();
  });

  it('muestra cada grupo con su separador', async () => {
    const groups = groupByDay(
      [aTask({ title: 'Pan', date: '2026-12-05' }), aTask({ title: 'Leche', date: '2026-12-06' })],
      '2026-12-05',
    );

    await render(TaskListComponent, { inputs: { groups, hasTasks: true } });

    expect(screen.getByRole('heading', { name: 'Hoy' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Mañana' })).toBeInTheDocument();
    expect(screen.getByText('Leche')).toBeInTheDocument();
  });
});

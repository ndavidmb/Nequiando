import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { aTask } from '../../../../../testing/task-builders';
import type { Task } from '../../data-access/task.model';

import { TaskItemComponent } from './task-item.component';

describe('TaskItemComponent', () => {
  async function setup(overrides: Partial<Task> = {}) {
    const toggled = vi.fn();
    const task = aTask({ id: 'a', title: 'Comprar pan', ...overrides });
    await render(TaskItemComponent, { inputs: { task }, on: { toggled } });
    return { toggled, user: userEvent.setup() };
  }

  it('muestra el título y la categoría de la tarea', async () => {
    await setup({ category: 'Casa' });

    expect(screen.getByText('Comprar pan')).toBeInTheDocument();
    expect(screen.getByText('Casa')).toBeInTheDocument();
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

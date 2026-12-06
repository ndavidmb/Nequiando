import { render, screen, waitFor } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import type { TaskFilters } from '../../data-access/task.model';

import { TaskFiltersComponent } from './task-filters.component';

describe('TaskFiltersComponent', () => {
  async function setup(filters: TaskFilters = { text: '', category: null, date: null }) {
    const filtersChange = vi.fn();
    await render(TaskFiltersComponent, {
      inputs: { filters, categories: ['Casa', 'Trabajo'] },
      on: { filtersChange },
    });
    return { filtersChange, user: userEvent.setup() };
  }

  it('muestra "Todas" seleccionada y un chip por categoría', async () => {
    await setup();

    expect(screen.getByRole('button', { name: 'Todas', pressed: true })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Casa', pressed: false })).toBeInTheDocument();
  });

  it('avisa la categoría elegida', async () => {
    const { filtersChange, user } = await setup();

    await user.click(screen.getByRole('button', { name: 'Trabajo' }));

    expect(filtersChange).toHaveBeenCalledWith({ category: 'Trabajo' });
  });

  it('vuelve a "Todas"', async () => {
    const { filtersChange, user } = await setup({ text: '', category: 'Casa', date: null });

    await user.click(screen.getByRole('button', { name: 'Todas' }));

    expect(filtersChange).toHaveBeenCalledWith({ category: null });
  });

  it('avisa el texto buscado tras una pausa', async () => {
    const { filtersChange, user } = await setup();

    await user.type(screen.getByLabelText('Busca'), 'pan');

    await waitFor(() => expect(filtersChange).toHaveBeenCalledWith({ text: 'pan' }));
    expect(filtersChange).toHaveBeenCalledTimes(1);
  });

  it('ofrece filtrar por día', async () => {
    await setup();

    expect(screen.getByRole('button', { name: 'Filtrar por día' })).toBeInTheDocument();
  });
});

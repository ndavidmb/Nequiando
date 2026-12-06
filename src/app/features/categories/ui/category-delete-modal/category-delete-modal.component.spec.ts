import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { CategoryDeleteModalComponent } from './category-delete-modal.component';

describe('CategoryDeleteModalComponent', () => {
  async function setup(count: number) {
    const dismiss = vi.fn();
    const { fixture } = await render(CategoryDeleteModalComponent, {
      inputs: { name: 'Casa', count, destinations: ['Trabajo'] },
    });
    fixture.componentInstance.modal = { dismiss } as unknown as HTMLIonModalElement;
    return { dismiss, user: userEvent.setup() };
  }

  it('pide una confirmación simple cuando no tiene tareas', async () => {
    const { dismiss, user } = await setup(0);

    expect(screen.getByRole('heading', { name: '¿Eliminar «Casa»?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Eliminar' }));

    expect(dismiss).toHaveBeenCalledWith({ action: 'delete' }, 'confirm');
  });

  it('pasa las tareas a la categoría elegida (caso 5)', async () => {
    const { dismiss, user } = await setup(2);
    expect(screen.getByRole('heading', { name: '«Casa» tiene 2 tareas' })).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Trabajo' }));
    await user.click(screen.getByRole('button', { name: 'Eliminar categoría' }));

    expect(dismiss).toHaveBeenCalledWith({ action: 'move', to: 'Trabajo' }, 'confirm');
  });

  it('pasa las tareas a "Sin categoría" por defecto', async () => {
    const { dismiss, user } = await setup(2);

    await user.click(screen.getByRole('button', { name: 'Eliminar categoría' }));

    expect(dismiss).toHaveBeenCalledWith({ action: 'move', to: null }, 'confirm');
  });

  it('elimina las tareas también (caso 6)', async () => {
    const { dismiss, user } = await setup(2);

    await user.click(screen.getByRole('radio', { name: 'Eliminarlas también' }));
    await user.click(screen.getByRole('button', { name: 'Eliminar categoría' }));

    expect(dismiss).toHaveBeenCalledWith({ action: 'delete' }, 'confirm');
  });

  it('se cierra sin cambios con "Mejor no"', async () => {
    const { dismiss, user } = await setup(2);

    await user.click(screen.getByRole('button', { name: 'Mejor no' }));

    expect(dismiss).toHaveBeenCalledWith(null, 'cancel');
  });
});

import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { CategoryRenameModalComponent } from './category-rename-modal.component';

describe('CategoryRenameModalComponent', () => {
  async function setup() {
    const dismiss = vi.fn();
    const validate = (name: string) => (!name.trim() ? 'empty' : name.trim() === 'Trabajo' ? 'duplicate' : null);
    const { fixture } = await render(CategoryRenameModalComponent, { inputs: { name: 'Casa', validate } });
    fixture.componentInstance.modal = { dismiss } as unknown as HTMLIonModalElement;
    return { dismiss, user: userEvent.setup() };
  }

  it('arranca con el nombre actual', async () => {
    await setup();

    expect(screen.getByLabelText('¿Cómo se va a llamar?')).toHaveValue('Casa');
  });

  it('avisa cuando el nombre ya existe y no deja guardar', async () => {
    const { user } = await setup();
    const field = screen.getByLabelText('¿Cómo se va a llamar?');

    await user.clear(field);
    await user.type(field, 'Trabajo');

    expect(screen.getByText('Ese nombre ya existe, prueba con otro')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled();
  });

  it('devuelve el nombre nuevo sin espacios sobrantes', async () => {
    const { dismiss, user } = await setup();
    const field = screen.getByLabelText('¿Cómo se va a llamar?');

    await user.clear(field);
    await user.type(field, ' Hogar {Enter}');

    expect(dismiss).toHaveBeenCalledWith('Hogar', 'confirm');
  });
});

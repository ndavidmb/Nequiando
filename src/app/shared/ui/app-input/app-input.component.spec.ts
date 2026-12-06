import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { AppInputComponent } from './app-input.component';

describe('AppInputComponent', () => {
  it('usa el label como nombre accesible y actualiza el valor al escribir', async () => {
    const valueChange = vi.fn();
    await render(`<app-input label="¿Qué tienes pendiente?" (valueChange)="valueChange($event)" />`, {
      imports: [AppInputComponent],
      componentProperties: { valueChange },
    });

    await userEvent.setup().type(screen.getByLabelText('¿Qué tienes pendiente?'), 'Pan');

    expect(valueChange).toHaveBeenLastCalledWith('Pan');
  });

  it('avisa cuando el usuario presiona Enter', async () => {
    const submitted = vi.fn();
    await render(AppInputComponent, { inputs: { label: 'Busca' }, on: { submitted } });

    await userEvent.setup().type(screen.getByLabelText('Busca'), 'x{Enter}');

    expect(submitted).toHaveBeenCalledTimes(1);
  });

  it('se vacía cuando quien lo usa limpia el valor', async () => {
    const { rerender, fixture } = await render(AppInputComponent, { inputs: { label: 'Nombre', value: 'Pan' } });
    expect(screen.getByLabelText('Nombre')).toHaveValue('Pan');

    await rerender({ inputs: { label: 'Nombre', value: '' }, partialUpdate: true });
    await fixture.whenStable();

    expect(screen.getByLabelText('Nombre')).toHaveValue('');
  });

  it('muestra el error en lugar de la ayuda', async () => {
    await render(AppInputComponent, {
      inputs: { label: 'Nombre', helper: 'Ayuda', error: 'Ese nombre ya existe, prueba con otro' },
    });

    expect(screen.getByText('Ese nombre ya existe, prueba con otro')).toBeInTheDocument();
    expect(screen.queryByText('Ayuda')).not.toBeInTheDocument();
  });
});

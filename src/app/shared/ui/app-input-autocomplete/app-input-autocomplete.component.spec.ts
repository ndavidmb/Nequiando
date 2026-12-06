import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { AppInputAutocompleteComponent } from './app-input-autocomplete.component';

describe('AppInputAutocompleteComponent', () => {
  async function setup() {
    const selected = vi.fn();
    const valueChange = vi.fn();
    await render(
      `<app-input-autocomplete
        label="Categoría (opcional)"
        [options]="options"
        (selected)="selected($event)"
        (valueChange)="valueChange($event)"
      />`,
      {
        imports: [AppInputAutocompleteComponent],
        componentProperties: { selected, valueChange, options: ['Café', 'Casa', 'Trabajo'] },
      },
    );
    return { selected, valueChange, user: userEvent.setup() };
  }

  it('sugiere coincidencias sin distinguir mayúsculas ni tildes', async () => {
    const { user } = await setup();

    await user.type(screen.getByLabelText('Categoría (opcional)'), 'CAF');

    expect(screen.getByRole('option', { name: 'Café' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Trabajo' })).not.toBeInTheDocument();
  });

  it('ofrece crear el valor cuando no existe', async () => {
    const { user } = await setup();

    await user.type(screen.getByLabelText('Categoría (opcional)'), 'Gym');

    expect(screen.getByRole('option', { name: 'Crear «Gym»' })).toBeInTheDocument();
  });

  it('no ofrece crear cuando ya existe uno equivalente', async () => {
    const { user } = await setup();

    await user.type(screen.getByLabelText('Categoría (opcional)'), 'cafe');

    expect(screen.queryByRole('option', { name: /Crear/ })).not.toBeInTheDocument();
  });

  it('elige la sugerencia tocada', async () => {
    const { user, selected, valueChange } = await setup();
    await user.type(screen.getByLabelText('Categoría (opcional)'), 'ca');

    await user.click(screen.getByRole('option', { name: 'Casa' }));

    expect(selected).toHaveBeenCalledWith('Casa');
    expect(valueChange).toHaveBeenLastCalledWith('Casa');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('elige la opción resaltada con las flechas y Enter', async () => {
    const { user, selected } = await setup();
    await user.type(screen.getByLabelText('Categoría (opcional)'), 'ca');

    await user.keyboard('{ArrowDown}{Enter}');

    expect(selected).toHaveBeenCalledWith('Casa');
  });
});

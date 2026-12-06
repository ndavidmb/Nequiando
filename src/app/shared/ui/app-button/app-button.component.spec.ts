import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { AppButtonComponent } from './app-button.component';

describe('AppButtonComponent', () => {
  it('muestra su texto y avisa al presionarlo', async () => {
    const pressed = vi.fn();
    await render(`<app-button (pressed)="pressed()">Guardar</app-button>`, {
      imports: [AppButtonComponent],
      componentProperties: { pressed },
    });

    await userEvent.setup().click(screen.getByRole('button', { name: 'Guardar' }));

    expect(pressed).toHaveBeenCalledTimes(1);
  });

  it('no avisa cuando está deshabilitado', async () => {
    const pressed = vi.fn();
    await render(`<app-button [disabled]="true" (pressed)="pressed()">Guardar</app-button>`, {
      imports: [AppButtonComponent],
      componentProperties: { pressed },
    });

    await userEvent.setup().click(screen.getByRole('button', { name: 'Guardar' }));

    expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled();
    expect(pressed).not.toHaveBeenCalled();
  });

  it('expone si un chip está seleccionado', async () => {
    await render(`<app-button [selected]="true">Todas</app-button>`, { imports: [AppButtonComponent] });

    expect(screen.getByRole('button', { name: 'Todas', pressed: true })).toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/angular';

import { MaintenancePage } from './maintenance.page';

describe('MaintenancePage', () => {
  it('avisa que la app está en mantenimiento', async () => {
    await render(MaintenancePage);

    expect(screen.getByRole('heading', { name: 'Estamos haciendo mejoras' })).toBeInTheDocument();
  });

  it('tranquiliza al usuario sobre sus tareas', async () => {
    await render(MaintenancePage);

    expect(screen.getByText(/Tus tareas siguen guardadas en tu celular/)).toBeInTheDocument();
  });
});

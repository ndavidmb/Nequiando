import { signal } from '@angular/core';
import { render, screen } from '@testing-library/angular';

import { FeatureFlagsService } from '../../../../core/storage/feature-flags.service';

import { MaintenancePage } from './maintenance.page';

describe('MaintenancePage', () => {
  // Con el flag apagado la página redirige a /tareas; aquí se prueba con el flag activo
  const providers = [{ provide: FeatureFlagsService, useValue: { flags: signal({ maintenance_mode: true }) } }];

  it('avisa que la app está en mantenimiento', async () => {
    await render(MaintenancePage, { providers });

    expect(screen.getByRole('heading', { name: 'Estamos haciendo mejoras' })).toBeInTheDocument();
  });

  it('tranquiliza al usuario sobre sus tareas', async () => {
    await render(MaintenancePage, { providers });

    expect(screen.getByText(/Tus tareas siguen guardadas en tu celular/)).toBeInTheDocument();
  });
});

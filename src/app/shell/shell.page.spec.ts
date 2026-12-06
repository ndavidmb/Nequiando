import { signal } from '@angular/core';
import { Router, provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular';
import { render, screen } from '@testing-library/angular';

import { FeatureFlagsService } from '../core/storage/feature-flags.service';

import { ShellPage } from './shell.page';

describe('ShellPage', () => {
  /** Arranca el shell con el flag `maintenance_mode` en el valor dado, sin hablar con Firebase. */
  async function setup(maintenanceMode: boolean) {
    const flags = { flags: signal({ maintenance_mode: maintenanceMode }) };
    const { fixture } = await render(ShellPage, {
      providers: [
        provideRouter([]),
        { provide: FeatureFlagsService, useValue: flags },
        { provide: NavController, useValue: { navigateForward: vi.fn() } },
      ],
      detectChangesOnRender: false,
    });
    const navigate = vi.spyOn(fixture.debugElement.injector.get(Router), 'navigate').mockResolvedValue(true);
    fixture.detectChanges(); // dispara ngOnInit con el espía ya puesto
    return { navigate, flags: flags.flags, fixture };
  }

  describe('con el flag de mantenimiento en true', () => {
    it('lleva al usuario a la pantalla de mantenimiento', async () => {
      const { navigate } = await setup(true);

      expect(navigate).toHaveBeenCalledExactlyOnceWith(['/mantenimiento']);
    });

    // FALLA ESPERADA (bug conocido): en la app real Firebase responde después de que el shell abre,
    // y ShellPage solo lee el flag una vez en ngOnInit. Quita `.fails` cuando el shell reaccione al flag.
    it.fails('lleva al usuario a mantenimiento cuando el flag se activa después de abrir la app', async () => {
      const { navigate, flags, fixture } = await setup(false);

      flags.set({ maintenance_mode: true });
      fixture.detectChanges();
      await fixture.whenStable();

      expect(navigate).toHaveBeenCalledExactlyOnceWith(['/mantenimiento']);
    });
  });

  describe('con el flag de mantenimiento en false', () => {
    it('no lleva al usuario a la pantalla de mantenimiento', async () => {
      const { navigate } = await setup(false);

      expect(navigate).not.toHaveBeenCalled();
    });

    it('muestra la app normal con el botón de crear tarea', async () => {
      await setup(false);

      // Las tabs (ion-tab-button) no se hidratan en jsdom: se verifican en e2e/maintenance.spec.ts.
      expect(screen.getByRole('button', { name: 'Crear tarea' })).toBeInTheDocument();
    });
  });
});

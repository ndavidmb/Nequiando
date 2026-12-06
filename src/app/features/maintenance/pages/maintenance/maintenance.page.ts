import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { constructOutline } from 'ionicons/icons';

import { Router } from '@angular/router';
import { FeatureFlagsService } from '../../../../core/storage/feature-flags.service';
import { AppEmptyStateComponent } from '../../../../shared/ui/app-empty-state/app-empty-state.component';

/** Pantalla completa (sin tab bar) que se muestra cuando el feature flag `maintenance_mode` está activo. */
@Component({
  selector: 'app-maintenance',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonContent, AppEmptyStateComponent],
  template: `
    <ion-content>
      <div class="flex min-h-full flex-col items-center justify-center gap-2 px-4 text-center">
        <h1 class="m-0 text-[28px] font-bold text-nequi-ink">Estamos haciendo mejoras</h1>
        <app-empty-state icon="construct-outline" class="py-6">
          Nequiando vuelve en un ratico. Tus tareas siguen guardadas en tu celular.
        </app-empty-state>
      </div>
    </ion-content>
  `,
})
export class MaintenancePage implements OnInit {
  constructor(
    private featureFlagsService: FeatureFlagsService,
    private router: Router,
  ) {
    addIcons({ constructOutline });
  }

  ngOnInit(): void {
    if (!this.featureFlagsService.flags().maintenance_mode) {
      this.router.navigate(['/tareas']);
    }
  }
}

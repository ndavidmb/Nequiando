import type { OnInit } from '@angular/core';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs, NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, grid, gridOutline, list, listOutline } from 'ionicons/icons';

import { FeatureFlagsService } from '../core/storage/feature-flags.service';

/** Barra inferior flotante con las tabs Tareas y Categorías, y el botón de acción para crear una tarea. */
@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  templateUrl: 'shell.page.html',
})
export class ShellPage implements OnInit {
  private readonly nav = inject(NavController);

  protected readonly tabs = [
    { tab: 'tareas', label: 'Tareas', icon: 'list-outline', activeIcon: 'list' },
    { tab: 'categorias', label: 'Categorías', icon: 'grid-outline', activeIcon: 'grid' },
  ] as const;
  protected readonly selected = signal<string>('tareas');

  constructor(
    private featureFlagsService: FeatureFlagsService,
    private router: Router,
  ) {
    addIcons({ add, list, listOutline, grid, gridOutline });
  }

  ngOnInit(): void {
    console.log(this.featureFlagsService.flags().maintenance_mode);
    if (this.featureFlagsService.flags().maintenance_mode) {
      this.router.navigate(['/mantenimiento']);
    }
  }

  protected onTabChange(event: { tab: string }): void {
    this.selected.set(event.tab);
  }

  protected createTask(): void {
    void this.nav.navigateForward('/tareas/nueva');
  }
}

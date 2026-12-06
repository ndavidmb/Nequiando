import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs, NavController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, grid, gridOutline, list, listOutline } from 'ionicons/icons';

/** Barra inferior flotante con las tabs Tareas y Categorías, y el botón de acción para crear una tarea. */
@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  templateUrl: 'shell.page.html',
})
export class ShellPage {
  private readonly nav = inject(NavController);

  protected readonly tabs = [
    { tab: 'tareas', label: 'Tareas', icon: 'list-outline', activeIcon: 'list' },
    { tab: 'categorias', label: 'Categorías', icon: 'grid-outline', activeIcon: 'grid' },
  ] as const;
  protected readonly selected = signal<string>('tareas');

  constructor() {
    addIcons({ add, list, listOutline, grid, gridOutline });
  }

  protected onTabChange(event: { tab: string }): void {
    this.selected.set(event.tab);
  }

  protected createTask(): void {
    void this.nav.navigateForward('/tareas/nueva');
  }
}

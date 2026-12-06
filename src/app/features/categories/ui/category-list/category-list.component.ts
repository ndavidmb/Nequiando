import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IonIcon, IonItem, IonItemOption, IonItemOptions, IonItemSliding } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { pricetagOutline } from 'ionicons/icons';

import { AppListItemComponent } from '../../../../shared/ui/app-list-item/app-list-item.component';
import { AppLongPressDirective } from '../../../../shared/ui/app-long-press.directive';

export interface CategoryRow {
  readonly name: string;
  readonly count: number;
}

/** Tarjetas de categoría: deslizar de derecha a izquierda para eliminar, mantener presionado para renombrar. */
@Component({
  selector: 'app-category-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-2' },
  imports: [
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonItem,
    IonIcon,
    AppListItemComponent,
    AppLongPressDirective,
  ],
  templateUrl: 'category-list.component.html',
})
export class CategoryListComponent {
  readonly items = input.required<readonly CategoryRow[]>();
  readonly removeRequested = output<string>();
  readonly renameRequested = output<string>();

  constructor() {
    addIcons({ pricetagOutline });
  }

  protected countLabel(count: number): string {
    if (count === 0) return 'Sin tareas';
    return count === 1 ? '1 tarea' : `${count} tareas`;
  }

  protected remove(sliding: IonItemSliding, name: string): void {
    void sliding.close();
    this.removeRequested.emit(name);
  }
}

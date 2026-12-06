import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { IonItem, IonItemOption, IonItemOptions, IonItemSliding } from '@ionic/angular';

import { AppCheckboxComponent } from '../../../../shared/ui/app-checkbox/app-checkbox.component';
import { AppListItemComponent } from '../../../../shared/ui/app-list-item/app-list-item.component';
import type { Task } from '../../data-access/task.model';

/** Tarjeta de tarea: deslizar de derecha a izquierda revela "Eliminar"; el checkbox alterna completada. */
@Component({
  selector: 'app-task-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  imports: [IonItemSliding, IonItemOptions, IonItemOption, IonItem, AppListItemComponent, AppCheckboxComponent],
  templateUrl: 'task-item.component.html',
})
export class TaskItemComponent {
  readonly task = input.required<Task>();
  readonly toggled = output<string>();
  readonly removed = output<string>();

  protected readonly checkboxLabel = computed(() => {
    const { title, completed } = this.task();
    return completed ? `Marcar «${title}» como pendiente` : `Completar «${title}»`;
  });
}

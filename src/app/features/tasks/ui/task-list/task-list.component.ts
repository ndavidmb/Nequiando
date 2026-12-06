import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { addIcons } from 'ionicons';
import { clipboardOutline, searchOutline } from 'ionicons/icons';

import { AppEmptyStateComponent } from '../../../../shared/ui/app-empty-state/app-empty-state.component';
import type { TaskGroup } from '../../data-access/task-grouping';
import { TaskItemComponent } from '../task-item/task-item.component';

/** Grupos por día con su separador, o el vacío que corresponda. */
@Component({
  selector: 'app-task-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  imports: [TaskItemComponent, AppEmptyStateComponent],
  template: `
    @for (group of groups(); track group.key) {
      <section [attr.aria-label]="group.label">
        <h2 class="mt-4 mb-2 text-xl font-medium text-nequi-muted">{{ group.label }}</h2>
        <div class="flex flex-col gap-2">
          @for (task of group.tasks; track task.id) {
            <app-task-item [task]="task" (toggled)="toggled.emit($event)" (removed)="removed.emit($event)" />
          }
        </div>
      </section>
    } @empty {
      @if (hasTasks()) {
        <app-empty-state icon="search-outline">No se ha encontrado ninguna tarea</app-empty-state>
      } @else {
        <app-empty-state icon="clipboard-outline">Debes agregar una tarea para comenzar</app-empty-state>
      }
    }
  `,
})
export class TaskListComponent {
  readonly groups = input.required<readonly TaskGroup[]>();
  readonly hasTasks = input.required<boolean>();
  readonly toggled = output<string>();
  readonly removed = output<string>();

  constructor() {
    addIcons({ clipboardOutline, searchOutline });
  }
}

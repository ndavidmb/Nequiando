import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, linkedSignal, output } from '@angular/core';

import { AppButtonComponent } from '../../../../shared/ui/app-button/app-button.component';
import { AppCalendarComponent } from '../../../../shared/ui/app-calendar/app-calendar.component';
import { AppInputComponent } from '../../../../shared/ui/app-input/app-input.component';
import type { TaskFilters } from '../../data-access/task.model';

const TEXT_DEBOUNCE_MS = 250;

/** Buscador con calendario y chips de categoría. Emite cambios parciales de los filtros. */
@Component({
  selector: 'app-task-filters',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-3' },
  imports: [AppInputComponent, AppCalendarComponent, AppButtonComponent],
  template: `
    <app-input variant="search" label="Busca" enterKeyHint="search" [value]="text()" (valueChange)="onText($event)">
      <app-calendar
        slot="end"
        variant="icon"
        label="Filtrar por día"
        [clearable]="true"
        [value]="filters().date"
        (valueChange)="filtersChange.emit({ date: $event })"
      />
    </app-input>

    @if (categories().length > 0) {
      <div class="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filtrar por categoría">
        <app-button
          size="sm"
          [variant]="filters().category === null ? 'primary' : 'outline'"
          [selected]="filters().category === null"
          (pressed)="filtersChange.emit({ category: null })"
        >
          Todas
        </app-button>
        @for (category of categories(); track category) {
          <app-button
            size="sm"
            [variant]="filters().category === category ? 'primary' : 'outline'"
            [selected]="filters().category === category"
            (pressed)="filtersChange.emit({ category })"
          >
            {{ category }}
          </app-button>
        }
      </div>
    }
  `,
})
export class TaskFiltersComponent {
  readonly filters = input.required<TaskFilters>();
  readonly categories = input.required<readonly string[]>();
  readonly filtersChange = output<Partial<TaskFilters>>();

  protected readonly text = linkedSignal(() => this.filters().text);
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clearTimer());
  }

  /** Filtra mientras se escribe, con una pausa corta para no recalcular en cada tecla. */
  protected onText(value: string): void {
    this.text.set(value);
    this.clearTimer();
    this.timer = setTimeout(() => this.filtersChange.emit({ text: value }), TEXT_DEBOUNCE_MS);
  }

  private clearTimer(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }
}

import { ChangeDetectionStrategy, Component, computed, input, model, signal } from '@angular/core';
import type { DatetimeCustomEvent } from '@ionic/angular';
import { IonDatetime, IonIcon, IonModal } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { calendarOutline } from 'ionicons/icons';

import { formatRelativeDay } from '../../utils/date';
import { AppButtonComponent } from '../app-button/app-button.component';

/** Campo de fecha (muestra "Hoy", "Mañana" o DD/MM/AAAA) o botón de calendario; abre un modal hoja. */
@Component({
  selector: 'app-calendar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  imports: [IonModal, IonDatetime, IonIcon, AppButtonComponent],
  templateUrl: 'app-calendar.component.html',
})
export class AppCalendarComponent {
  readonly value = model<string | null>(null);
  readonly label = input.required<string>();
  readonly clearable = input(false);
  readonly variant = input<'field' | 'icon'>('field');

  protected readonly open = signal(false);
  protected readonly display = computed(() => {
    const value = this.value();
    return value ? formatRelativeDay(value) : 'Todos los días';
  });

  constructor() {
    addIcons({ calendarOutline });
  }

  protected pick(event: Event): void {
    const raw = (event as DatetimeCustomEvent).detail.value;
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (value) this.value.set(value.slice(0, 10));
    this.open.set(false);
  }

  protected clear(): void {
    this.value.set(null);
    this.open.set(false);
  }
}

import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkOutline } from 'ionicons/icons';

/**
 * Checkbox de tarea: círculo de 28px, magenta al marcar, zona táctil de 48px.
 * Es un botón nativo con role="checkbox" para que funcione con lectores de pantalla y en jsdom.
 */
@Component({
  selector: 'app-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex' },
  imports: [IonIcon],
  template: `
    <button
      type="button"
      role="checkbox"
      class="flex size-12 shrink-0 items-center justify-center rounded-full"
      [attr.aria-checked]="checked()"
      [attr.aria-label]="label()"
      (click)="toggle($event)"
    >
      <span
        class="flex size-7 items-center justify-center rounded-full border-2 transition-colors"
        [class]="
          checked()
            ? 'border-nequi-magenta bg-nequi-magenta text-white'
            : 'border-nequi-muted bg-white text-transparent'
        "
      >
        <ion-icon name="checkmark-outline" class="text-lg" aria-hidden="true" />
      </span>
    </button>
  `,
})
export class AppCheckboxComponent {
  readonly checked = model(false);
  readonly label = input.required<string>();

  constructor() {
    addIcons({ checkmarkOutline });
  }

  protected toggle(event: Event): void {
    event.stopPropagation();
    this.checked.set(!this.checked());
  }
}

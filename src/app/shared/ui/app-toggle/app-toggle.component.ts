import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import type { ToggleCustomEvent } from '@ionic/angular';
import { IonToggle } from '@ionic/angular';

/** Toggle de marca, como "Guardar como favorito": gris apagado, magenta encendido. El label va en el slot. */
@Component({
  selector: 'app-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  imports: [IonToggle],
  template: `
    <ion-toggle
      class="w-full text-base font-medium text-nequi-ink [--handle-background-checked:white] [--handle-background:white] [--track-background-checked:var(--color-nequi-magenta)] [--track-background:var(--color-nequi-line)]"
      justify="space-between"
      labelPlacement="start"
      [checked]="checked()"
      (ionChange)="onChange($event)"
    >
      <ng-content />
    </ion-toggle>
  `,
})
export class AppToggleComponent {
  readonly checked = model(false);

  protected onChange(event: Event): void {
    this.checked.set((event as ToggleCustomEvent).detail.checked);
  }
}

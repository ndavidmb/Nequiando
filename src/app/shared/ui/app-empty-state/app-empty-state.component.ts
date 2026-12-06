import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IonIcon } from '@ionic/angular';

/** Icono magenta + mensaje centrado. El icono debe estar registrado con addIcons por quien lo usa. */
@Component({
  selector: 'app-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col items-center gap-4 px-8 py-12 text-center' },
  imports: [IonIcon],
  template: `
    <ion-icon [name]="icon()" class="text-5xl text-nequi-magenta" aria-hidden="true" />
    <p class="text-[17px] font-medium text-nequi-ink"><ng-content /></p>
    <ng-content select="[slot=action]" />
  `,
})
export class AppEmptyStateComponent {
  readonly icon = input.required<string>();
}

import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';

import { AppButtonComponent } from '../../../../shared/ui/app-button/app-button.component';
import { AppInputComponent } from '../../../../shared/ui/app-input/app-input.component';

export type RenameValidation = (name: string) => 'empty' | 'duplicate' | null;

/** Modal para cambiar el nombre. La regla de validación la pasa el page (viene del store). */
@Component({
  selector: 'app-category-rename-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AppInputComponent, AppButtonComponent],
  template: `
    <div class="flex flex-col gap-4 px-4 pt-6 pb-4">
      <h2 class="m-0 text-xl font-bold text-nequi-ink">Cambia el nombre</h2>
      <app-input label="¿Cómo se va a llamar?" [error]="errorText()" [(value)]="value" (submitted)="save()" />
      <div class="flex flex-col gap-3 pt-2">
        <app-button variant="outline" [block]="true" (pressed)="cancel()">Mejor no</app-button>
        <app-button [block]="true" [disabled]="!!validation()" (pressed)="save()">Guardar</app-button>
      </div>
    </div>
  `,
})
export class CategoryRenameModalComponent {
  readonly name = input.required<string>();
  readonly validate = input.required<RenameValidation>();

  modal?: HTMLIonModalElement;

  protected readonly value = linkedSignal(() => this.name());
  protected readonly validation = computed(() => this.validate()(this.value()));
  protected readonly errorText = computed(() =>
    this.validation() === 'duplicate' ? 'Ese nombre ya existe, prueba con otro' : null,
  );

  protected cancel(): void {
    void this.modal?.dismiss(null, 'cancel');
  }

  protected save(): void {
    if (this.validation()) return;
    void this.modal?.dismiss(this.value().trim(), 'confirm');
  }
}

import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

import { AppButtonComponent } from '../../../../shared/ui/app-button/app-button.component';

/** Resultado al confirmar: borrar las tareas también o moverlas (`to: null` = "Sin categoría"). */
export type CategoryDeleteResult =
  { readonly action: 'delete' } | { readonly action: 'move'; readonly to: string | null };

/**
 * Confirmación simple (sin tareas) o elección entre reasignar y eliminar las tareas.
 * Se abre con ModalController; Ionic le asigna `modal` para cerrarse con el resultado.
 */
@Component({
  selector: 'app-category-delete-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AppButtonComponent],
  templateUrl: 'category-delete-modal.component.html',
})
export class CategoryDeleteModalComponent {
  readonly name = input.required<string>();
  readonly count = input.required<number>();
  /** Categorías a las que se pueden pasar las tareas (sin la que se elimina). */
  readonly destinations = input<readonly string[]>([]);

  modal?: HTMLIonModalElement;

  protected readonly action = signal<'move' | 'delete'>('move');
  protected readonly destination = signal<string | null>(null);
  protected readonly tasksLabel = computed(() => (this.count() === 1 ? '1 tarea' : `${this.count()} tareas`));

  protected cancel(): void {
    void this.modal?.dismiss(null, 'cancel');
  }

  protected confirm(): void {
    const result: CategoryDeleteResult =
      this.count() === 0 || this.action() === 'delete'
        ? { action: 'delete' }
        : { action: 'move', to: this.destination() };
    void this.modal?.dismiss(result, 'confirm');
  }
}

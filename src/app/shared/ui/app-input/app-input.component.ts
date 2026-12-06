import type { ElementRef } from '@angular/core';
import { ChangeDetectionStrategy, Component, effect, input, model, output, viewChild } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { searchOutline } from 'ionicons/icons';

/** Campo relleno de marca ("¿Cuánto vas a enviar?") o buscador ("Busca"). */
@Component({
  selector: 'app-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  imports: [IonIcon],
  templateUrl: 'app-input.component.html',
})
export class AppInputComponent {
  readonly value = model('');
  readonly label = input.required<string>();
  readonly helper = input<string | null>(null);
  readonly error = input<string | null>(null);
  readonly variant = input<'field' | 'search'>('field');
  readonly enterKeyHint = input<'done' | 'next' | 'search'>('done');
  readonly submitted = output<void>();
  readonly keyPressed = output<KeyboardEvent>();
  readonly focused = output<void>();
  readonly blurred = output<void>();

  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');

  constructor() {
    addIcons({ searchOutline });
    // Sincroniza el DOM con el modelo también cuando el padre lo limpia (p. ej. "Crear otra después de esta").
    effect(() => {
      const value = this.value();
      const el = this.field().nativeElement;
      if (el.value !== value) el.value = value;
    });
  }

  focus(): void {
    this.field().nativeElement.focus();
  }

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }

  protected onKeydown(event: KeyboardEvent): void {
    this.keyPressed.emit(event);
    if (event.key === 'Enter' && !event.defaultPrevented) this.submitted.emit();
  }
}

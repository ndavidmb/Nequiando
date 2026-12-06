import { ChangeDetectionStrategy, Component, computed, input, model, output, signal, viewChild } from '@angular/core';

import { normalize } from '../../utils/text';
import { AppInputComponent } from '../app-input/app-input.component';

interface Suggestion {
  readonly value: string;
  readonly label: string;
  readonly create: boolean;
}

const MAX_SUGGESTIONS = 5;

/** AppInput + lista de sugerencias (sin distinguir mayúsculas ni tildes) con la opción de crear un valor nuevo. */
@Component({
  selector: 'app-input-autocomplete',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'relative block' },
  imports: [AppInputComponent],
  templateUrl: 'app-input-autocomplete.component.html',
})
export class AppInputAutocompleteComponent {
  readonly value = model('');
  readonly options = input<readonly string[]>([]);
  readonly label = input.required<string>();
  readonly helper = input<string | null>(null);
  readonly createLabel = input<(text: string) => string>((text) => `Crear «${text}»`);
  readonly selected = output<string>();
  readonly submitted = output<void>();

  protected readonly open = signal(false);
  protected readonly active = signal(0);

  protected readonly suggestions = computed<Suggestion[]>(() => {
    const text = this.value().trim();
    const query = normalize(text);
    if (!query) return [];
    const options = this.options();
    const matches = options
      .filter((o) => normalize(o).includes(query))
      .slice(0, MAX_SUGGESTIONS)
      .map((o) => ({ value: o, label: o, create: false }));
    const exact = options.some((o) => normalize(o) === query);
    return exact ? matches : [...matches, { value: text, label: this.createLabel()(text), create: true }];
  });

  protected readonly expanded = computed(() => this.open() && this.suggestions().length > 0);

  private readonly field = viewChild.required(AppInputComponent);

  focus(): void {
    this.field().focus();
  }

  protected onType(text: string): void {
    this.value.set(text);
    this.active.set(0);
    this.open.set(true);
  }

  protected onKey(event: KeyboardEvent): void {
    if (!this.expanded()) return;
    const count = this.suggestions().length;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.active.update((i) => (i + 1) % count);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.active.update((i) => (i - 1 + count) % count);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.choose(this.suggestions()[this.active()]);
    } else if (event.key === 'Escape') {
      this.open.set(false);
    }
  }

  protected choose(suggestion: Suggestion): void {
    this.value.set(suggestion.value);
    this.open.set(false);
    this.selected.emit(suggestion.value);
  }

  protected optionId(index: number): string {
    return `${this.label()}-option-${index}`;
  }
}

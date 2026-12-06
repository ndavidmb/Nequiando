import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

/** Botón de marca: "Continuar" (primary), "Hoy / Más Movimientos" (outline) o destructivo (danger). */
@Component({
  selector: 'app-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex', '[class.w-full]': 'block()' },
  template: `
    <button
      [type]="type()"
      [disabled]="disabled()"
      [attr.aria-pressed]="selected()"
      [class]="classes()"
      (click)="pressed.emit()"
    >
      <ng-content select="[slot=start]" />
      <ng-content />
    </button>
  `,
})
export class AppButtonComponent {
  readonly variant = input<'primary' | 'outline' | 'danger'>('primary');
  readonly size = input<'md' | 'sm'>('md');
  readonly block = input(false);
  readonly disabled = input(false);
  readonly type = input<'button' | 'submit'>('button');
  /** Para chips de filtro: expone aria-pressed. null = no es un botón conmutable. */
  readonly selected = input<boolean | null>(null);
  readonly pressed = output<void>();

  protected readonly classes = computed(() => {
    const base =
      'flex w-full items-center justify-center gap-2 rounded-xl px-5 font-semibold transition-colors disabled:cursor-not-allowed';
    const size = this.size() === 'md' ? 'min-h-[52px] text-[17px]' : 'min-h-10 px-4 text-sm whitespace-nowrap';
    const variant = {
      primary: 'bg-nequi-magenta text-white active:bg-nequi-magenta-pressed disabled:bg-nequi-magenta-disabled',
      outline: 'border-[1.5px] border-nequi-ink bg-white text-nequi-ink active:bg-nequi-field',
      danger: 'bg-nequi-danger text-white disabled:opacity-50',
    }[this.variant()];
    return `${base} ${size} ${variant}`;
  });
}

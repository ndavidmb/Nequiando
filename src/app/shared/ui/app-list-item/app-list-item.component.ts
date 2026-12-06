import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

/** Fila de marca: tarjeta de movimiento o de servicio (card), fila del toggle (outline) o sugerencia (flat). */
@Component({
  selector: 'app-list-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.role]': 'interactive() ? "button" : null',
    '[attr.tabindex]': 'interactive() ? 0 : null',
    '(click)': 'interactive() && pressed.emit()',
    '(keydown.enter)': 'interactive() && pressed.emit()',
  },
  template: `
    <ng-content select="[slot=start]" />
    <div class="flex min-w-0 flex-1 flex-col gap-0.5">
      <div class="text-base font-medium break-words text-nequi-ink"><ng-content /></div>
      <div class="text-sm text-nequi-muted empty:hidden"><ng-content select="[slot=subtitle]" /></div>
    </div>
    <ng-content select="[slot=end]" />
  `,
})
export class AppListItemComponent {
  readonly variant = input<'card' | 'outline' | 'flat'>('card');
  readonly interactive = input(false);
  readonly pressed = output<void>();

  protected readonly classes = computed(() => {
    const base = 'flex items-center gap-4';
    const variant = {
      card: 'rounded-md border border-nequi-line bg-white py-3 pr-2 pl-5 shadow-[0_2px_4px_rgba(32,0,32,0.08)]',
      outline: 'rounded-xl border-[1.5px] border-nequi-line bg-white px-5 py-3',
      flat: 'px-5 py-3',
    }[this.variant()];
    const interactive = this.interactive() ? 'cursor-pointer active:bg-nequi-field' : '';
    return `${base} ${variant} ${interactive}`;
  });
}

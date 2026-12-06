import { DestroyRef, Directive, inject, output } from '@angular/core';

const DELAY_MS = 500;
const TOLERANCE_PX = 10;

/** Emite `longPressed` tras 500 ms presionando sin moverse más de 10 px. No reemplaza el click normal. */
@Directive({
  selector: '[appLongPress]',
  host: {
    '(pointerdown)': 'start($event)',
    '(pointermove)': 'move($event)',
    '(pointerup)': 'cancel()',
    '(pointercancel)': 'cancel()',
    '(pointerleave)': 'cancel()',
    '(contextmenu)': '$event.preventDefault()',
  },
})
export class AppLongPressDirective {
  readonly longPressed = output<void>();

  private timer: ReturnType<typeof setTimeout> | null = null;
  private origin = { x: 0, y: 0 };

  constructor() {
    inject(DestroyRef).onDestroy(() => this.cancel());
  }

  protected start(event: PointerEvent): void {
    this.cancel();
    this.origin = { x: event.clientX, y: event.clientY };
    this.timer = setTimeout(() => {
      this.timer = null;
      navigator.vibrate?.(15);
      this.longPressed.emit();
    }, DELAY_MS);
  }

  protected move(event: PointerEvent): void {
    if (Math.hypot(event.clientX - this.origin.x, event.clientY - this.origin.y) > TOLERANCE_PX) this.cancel();
  }

  protected cancel(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }
}

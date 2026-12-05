# Componentes de marca: API y ejemplos

Reglas comunes:
- Carpeta `src/app/shared/ui/app-<nombre>/` con `.ts`, `.html` y `.spec.ts`; `.scss` solo si hay que tocar `--ion-*` o `::part`.
- `ChangeDetectionStrategy.OnPush`, `input()`, `model()` para two-way binding, `output()` para eventos.
- `:host { display: block }` (o `inline-flex` en el botón) y **ningún margen externo**.
- Contenido por `<ng-content>`; los slots con nombre se proyectan con `select="[slot=x]"`.

## Configuración del tema

`src/tailwind.css`, después de los imports:

```css
@theme {
  --font-sans: 'Manrope Variable', system-ui, sans-serif;
  --color-nequi-magenta: #da0081;
  --color-nequi-magenta-pressed: #b5006b;
  --color-nequi-magenta-disabled: #f07ec2;
  --color-nequi-ink: #200020;
  --color-nequi-muted: #7b6f7a;
  --color-nequi-field: #fbf5f9;
  --color-nequi-lilac: #eee8f6;
  --color-nequi-line: #e6e1e6;
  --color-nequi-success: #00a859;
  --color-nequi-danger: #e0264b;
}
```

`src/theme/variables.scss`:

```scss
:root {
  --ion-font-family: 'Manrope Variable', system-ui, sans-serif;
  --ion-background-color: #ffffff;
  --ion-text-color: #200020;

  --ion-color-primary: #da0081;
  --ion-color-primary-rgb: 218, 0, 129;
  --ion-color-primary-contrast: #ffffff;
  --ion-color-primary-contrast-rgb: 255, 255, 255;
  --ion-color-primary-shade: #b5006b;
  --ion-color-primary-tint: #de1a8e;

  --ion-color-danger: #e0264b;
  --ion-color-danger-rgb: 224, 38, 75;
  --ion-color-danger-contrast: #ffffff;
  --ion-color-danger-contrast-rgb: 255, 255, 255;
  --ion-color-danger-shade: #c52142;
  --ion-color-danger-tint: #e33c5d;
}
```

`src/global.scss`: agrega `@import '@fontsource-variable/manrope';` y quita el import de `dark.system.css`.

## AppButton

| API | Tipo | Default | Nota |
|---|---|---|---|
| `variant` | `'primary' \| 'outline' \| 'danger'` | `'primary'` | |
| `size` | `'md' \| 'sm'` | `'md'` | `md` 52px de alto; `sm` 40px, para los chips de filtro |
| `block` | `boolean` | `false` | Ocupa todo el ancho |
| `disabled` | `boolean` | `false` | |
| `type` | `'button' \| 'submit'` | `'button'` | |
| `pressed` | `output<void>` | | |
| slot default | | | Texto; slot `start` para un icono |

```ts
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.w-full]': 'block()', class: 'inline-flex' },
  template: `
    <button [type]="type()" [disabled]="disabled()" [class]="classes()" (click)="pressed.emit()">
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
  readonly pressed = output<void>();

  protected readonly classes = computed(() => {
    const base =
      'flex w-full items-center justify-center gap-2 rounded-xl px-5 font-medium transition-colors disabled:cursor-not-allowed';
    const size = this.size() === 'md' ? 'min-h-[52px] text-[17px]' : 'min-h-10 text-sm whitespace-nowrap';
    const variant = {
      primary:
        'bg-nequi-magenta text-white active:bg-nequi-magenta-pressed disabled:bg-nequi-magenta-disabled',
      outline: 'border-[1.5px] border-nequi-ink bg-white text-nequi-ink active:bg-nequi-field',
      danger: 'bg-nequi-danger text-white disabled:opacity-50',
    }[this.variant()];
    return `${base} ${size} ${variant}`;
  });
}
```

## AppInput

| API | Tipo | Default | Nota |
|---|---|---|---|
| `value` | `model<string>` | `''` | Two-way: `[(value)]` |
| `label` | `string` | requerido | Es el placeholder y sube al escribir; también es el nombre accesible |
| `helper` | `string \| null` | `null` | Texto de ayuda debajo (`text-sm text-nequi-muted`) |
| `error` | `string \| null` | `null` | Reemplaza la ayuda, en `nequi-danger` |
| `variant` | `'field' \| 'search'` | `'field'` | `field` 64px; `search` 48px con icono de lupa y label fijo como placeholder |
| `enterKeyHint` | `'done' \| 'next' \| 'search'` | `'done'` | |
| `submitted` | `output<void>` | | Al presionar Enter |
| slots | `start`, `end` | | Iconos o botones dentro del campo |

```html
<label class="flex items-center gap-3 rounded-xl bg-nequi-field px-5"
       [class.min-h-16]="variant() === 'field'" [class.min-h-12]="variant() === 'search'">
  @if (variant() === 'search') {
    <ion-icon name="search-outline" class="text-2xl text-nequi-muted" aria-hidden="true" />
  }
  <ng-content select="[slot=start]" />
  <span class="relative flex-1">
    <input
      class="peer w-full bg-transparent text-[17px] text-nequi-ink outline-none placeholder:text-transparent"
      [class.pt-4]="variant() === 'field'"
      [placeholder]="label()"
      [attr.aria-label]="label()"
      [enterKeyHint]="enterKeyHint()"
      [value]="value()"
      (input)="value.set($any($event.target).value)"
      (keydown.enter)="submitted.emit()" />
    <!-- Label flotante: grande cuando está vacío, pequeño arriba cuando hay texto -->
    <span class="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[17px] text-nequi-ink transition-all
                 peer-not-placeholder-shown:top-1 peer-not-placeholder-shown:translate-y-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:text-nequi-muted">
      {{ label() }}
    </span>
  </span>
  <ng-content select="[slot=end]" />
</label>
@if (error() ?? helper(); as text) {
  <p class="mt-2 text-sm" [class.text-nequi-danger]="error()" [class.text-nequi-muted]="!error()">{{ text }}</p>
}
```

## AppInputAutocomplete

| API | Tipo | Nota |
|---|---|---|
| `value` | `model<string>` | Texto escrito o elegido |
| `options` | `readonly string[]` | Lista completa; el componente filtra sin distinguir mayúsculas ni tildes |
| `label`, `helper` | `string` | Igual que AppInput |
| `createLabel` | `(text: string) => string` | Texto de la opción para crear: por defecto `Crear "${text}"` |
| `selected` | `output<string>` | Al elegir una sugerencia o la opción de crear |

Comportamiento: muestra hasta 5 sugerencias bajo el campo, en una tarjeta `AppListItem` compacta, mientras el campo tiene foco y texto. Si nada coincide exactamente, la última opción es "crear". Enter elige la primera opción resaltada. Con flechas arriba y abajo se mueve la selección (`role="listbox"` y `aria-activedescendant`).

## AppCalendar

| API | Tipo | Nota |
|---|---|---|
| `value` | `model<string \| null>` | `YYYY-MM-DD` |
| `label` | `string` | Por ejemplo "¿Para cuándo?" |
| `clearable` | `boolean` | En filtros: agrega la opción "Todos los días" que pone `null` |
| `variant` | `'field' \| 'icon'` | `field`: se ve como AppInput y muestra "Hoy", "Mañana" o DD/MM/AAAA; `icon`: solo el botón `calendar-outline` (para el buscador), con un punto magenta si hay fecha |

Abre `ion-modal` hoja con `ion-datetime presentation="date" locale="es-CO" [firstDayOfWeek]="1"` y color primary.

## AppCheckbox

| API | Tipo | Nota |
|---|---|---|
| `checked` | `model<boolean>` | |
| `label` | `string` | Requerido, para accesibilidad (no se muestra) |

`ion-checkbox` con `--size: 28px; --border-radius: 50%; --border-color: #7b6f7a; --checkbox-background-checked: #da0081; --border-color-checked: #da0081`, dentro de un contenedor de 48×48px centrado.

## AppToggle

| API | Tipo | Nota |
|---|---|---|
| `checked` | `model<boolean>` | |
| slot default | | El label va dentro, a la izquierda |

`ion-toggle justify="space-between"` con `--track-background: #c4c4c4; --track-background-checked: #da0081; --handle-background: #fff`.

## AppListItem

| API | Tipo | Nota |
|---|---|---|
| `variant` | `'card' \| 'outline' \| 'flat'` | `card`: blanco, borde `nequi-line`, sombra, `rounded-md`; `outline`: borde de 1.5px sin sombra, `rounded-xl` (fila del toggle); `flat`: sin borde (sugerencias) |
| `interactive` | `boolean` | Agrega estado presionado y `role="button"` |
| `pressed` | `output<void>` | |
| slots | `start`, default (título), `subtitle`, `end` | |

Estructura: `flex items-center gap-4 p-5`; título `text-base font-medium text-nequi-ink`, subtítulo `text-sm text-nequi-muted`.

## AppEmptyState

| API | Tipo | Nota |
|---|---|---|
| `icon` | `string` | Nombre de ionicon, en magenta, 48px |
| slot default | | Mensaje |
| slot `action` | | Botón opcional |

## AppLongPressDirective (`appLongPress`)

`output` `longPressed` tras 500ms de `pointerdown` sin mover más de 10px; se cancela con `pointerup`, `pointercancel` o al desplazar. No reemplaza el click normal.

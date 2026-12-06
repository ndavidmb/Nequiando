---
name: sistema-diseno
description: Sistema de diseño de Nequiando inspirado en la app de Nequi (magenta, fondo rosado de inputs, tarjetas blancas, barra inferior flotante). Úsala SIEMPRE que vayas a crear o modificar un componente visual, un page, estilos, colores, tipografía, iconos o el tema de Ionic/Tailwind; al crear AppButton, AppInput, AppCheckbox, AppToggle, AppCalendar, AppListItem, AppInputAutocomplete o AppEmptyState; o cuando se pregunte cómo debe verse algo.
---

# Sistema de diseño de Nequiando

Las referencias visuales son las capturas de la app de Nequi en `work-progress/`:

| Captura | Qué tomar de ella |
|---|---|
| `IMG_4302.PNG` (Movimientos) | Lista: título de página, buscador, botones Hoy/Más, separador de día, tarjetas de movimiento |
| `IMG_4303.PNG` (Servicios) | Categorías: tarjetas blancas con icono de línea magenta y texto |
| `IMG_4304.PNG` (Envía plata) | Formulario: flecha atrás, título grande, inputs rellenos, texto de ayuda, fila con toggle, botón inferior a lo ancho |
| Las tres | Barra inferior flotante con tab activo lila y botón cuadrado magenta a la derecha |

Principios: **minimalista, pocos toques, mucho aire.** Fondo blanco, un solo color de acento (magenta) y el texto casi negro con tinte morado. Nada de degradados ni sombras fuertes.

## Tokens

Defínelos una sola vez en `src/tailwind.css` (`@theme`) y en `src/theme/variables.scss` (Ionic). No uses colores sueltos en los componentes.

| Token | Valor | Uso |
|---|---|---|
| `nequi-magenta` | `#DA0081` | Botón primario, acción principal, checkbox/toggle activo, iconos de categoría |
| `nequi-magenta-pressed` | `#B5006B` | Estado presionado |
| `nequi-magenta-disabled` | `#F07EC2` | Botón primario deshabilitado (texto blanco igual) |
| `nequi-ink` | `#200020` | Texto principal, títulos, borde del botón secundario, status bar |
| `nequi-muted` | `#7B6F7A` | Texto de ayuda, placeholder, separadores de día |
| `nequi-field` | `#FBF5F9` | Fondo de inputs y buscador |
| `nequi-lilac` | `#EEE8F6` | Fondo del tab activo |
| `nequi-line` | `#E6E1E6` | Bordes de tarjetas y filas, divisor bajo el header |
| `nequi-success` | `#00A859` | Confirmaciones |
| `nequi-danger` | `#E0264B` | Eliminar, errores |
| `--ion-background-color` | `#FFFFFF` | Fondo de pantallas |

- **Tipografía:** Manrope (`npm i @fontsource-variable/manrope`, importada en `global.scss`; va empaquetada porque la app corre sin red en Cordova). Asígnala a `--ion-font-family` y a `--font-sans`.
  - Título de página: `text-[28px] font-bold text-nequi-ink` (Servicios, Envía plata)
  - Título de sección o separador de día: `text-xl text-nequi-muted` (el "Hoy" de Movimientos)
  - Cuerpo y labels: `text-base` o `text-[17px]`, peso 500
  - Ayuda: `text-sm text-nequi-muted`
- **Radios:** inputs y botones `rounded-xl` (12px); tarjetas `rounded-md` (6px); barra inferior y botón de acción `rounded-2xl` (16px); badges `rounded-full`.
- **Sombra de tarjeta:** `shadow-[0_2px_4px_rgba(32,0,32,0.08)]` con borde `border border-nequi-line`.
- **Espaciado:** margen lateral de página 16px (`px-4`), separación entre campos 12px (`gap-3`), padding interno de tarjeta 20px.
- **Iconos:** ionicons en variante `-outline` (trazo fino, como en Nequi), 24px; magenta dentro de tarjetas de categoría, `nequi-ink` en el resto.
- **Táctil:** toda zona tocable mide 48×48px o más; el checkbox de tarea es grande (ver componentes).
- **Capas CSS:** el CSS global de Ionic se importa en `src/tailwind.css` dentro de `@layer ionic`, antes de las utilidades. No lo importes sin capa en `global.scss`: el `normalize.css` de Ionic (`button { border-radius: 0; padding: 0; border: 0 }`) le ganaría a `rounded-xl`, `px-5`, `border-*`. Sin preflight, `tailwind.css` trae un reset mínimo de `button` e `input` en `@layer base`.
- **Variables de Ionic desde Tailwind:** usa propiedades arbitrarias en el HTML (`[--background:transparent]`, `[--track-background-checked:var(--color-nequi-magenta)]`) en lugar de un `.scss`.
- `ion-tab-bar` trae `contain: strict`: para que tome la altura de su contenido necesita `h-auto [contain:none]`.
- **Solo tema claro**, como Nequi. Quita `@import '@ionic/angular/css/palettes/dark.system.css'` de `global.scss` y la variante `dark` de `tailwind.css`.

## Componentes de marca (`shared/ui/`)

Son **dumb components**: ya traen el estilo de marca, pero **no traen márgenes ni posicionamiento** (eso lo decide quien los usa), reciben su contenido por `<ng-content>` con slots y solo emiten eventos. No inyectan stores ni servicios. Su API completa y un ejemplo de implementación están en [references/componentes.md](references/componentes.md).

| Componente | Se parece a | Resumen |
|---|---|---|
| `AppButton` | "Hoy" / "Más Movimientos" / "Continuar" | `variant: 'primary' \| 'outline'`, `block`, `disabled`, `type`; texto por slot |
| `AppInput` | "Cel", "¿Cuánto vas a enviar?", buscador "Busca" | Campo relleno `nequi-field`, sin borde; label flotante; ayuda debajo; slots `start` / `end` para iconos; `variant: 'field' \| 'search'` |
| `AppInputAutocomplete` | AppInput + lista de sugerencias | Sugiere coincidencias y ofrece crear un valor nuevo |
| `AppCalendar` | Un AppInput que muestra "Hoy" o la fecha | Abre `ion-datetime` en un modal hoja; `clearable` para filtros |
| `AppCheckbox` | Checkbox de tarea | Círculo de 28px, magenta al marcar, zona táctil de 48px |
| `AppToggle` | "Guardar como favorito" | `ion-toggle` gris apagado / magenta encendido |
| `AppListItem` | Tarjeta de movimiento o de servicio | `variant: 'card' \| 'outline'`; slots `start`, default, `subtitle`, `end` |
| `AppEmptyState` | — | Icono + mensaje centrado, texto por slot |

Si una pantalla necesita un componente que no está aquí, primero evalúa si es genérico (va en `shared/ui/` con prefijo `App`) o del dominio (va en `features/<x>/ui/`).

## Patrones de pantalla

### Shell (barra inferior)
- `ion-tab-bar` transparente; dentro, una barra blanca flotante `rounded-2xl` con sombra y margen de 16px, con dos tabs: **Tareas** (`list-outline`) y **Categorías** (`grid-outline`).
- Tab activo: fondo `nequi-lilac`, `rounded-xl`, icono relleno y texto en negrita `nequi-ink`. Inactivo: icono outline, texto normal.
- A la derecha y separado de la barra, el **botón de acción**: cuadrado de 64px, `bg-nequi-magenta rounded-2xl`, icono `add` blanco de 32px y `aria-label="Crear tarea"`. Navega a `/tareas/nueva`. Equivale al botón "$" de Nequi.

### Lista de tareas (como Movimientos)
- Header sin borde: título grande alineado a la izquierda y debajo el buscador (`AppInput variant="search"`) con un botón de calendario en el slot `end`.
- Filtro de categoría: fila horizontal con scroll de `AppButton` pequeños: "Todas" + cada categoría; el seleccionado va `primary` y el resto `outline`, igual que Hoy / Más Movimientos.
- Divisor `border-b border-nequi-line` bajo el header.
- Separadores de día como el "Hoy" de Movimientos (`text-xl text-nequi-muted`, `mt-4 mb-2`).
- Cada tarea es un `AppListItem variant="card"` con el título, la categoría como subtítulo y `AppCheckbox` al final. Completada: título con `line-through` y `text-nequi-muted`.
- Deslizar de derecha a izquierda revela "Eliminar" en `nequi-danger` (`ion-item-options side="end"`, con `normal-case` porque Ionic lo pone en mayúsculas en modo md).

### Categorías (como Servicios)
- Título grande y lista de `AppListItem variant="card"`: icono `pricetag-outline` magenta en `start`, nombre y número de tareas en `subtitle`.
- Deslizar de derecha a izquierda para eliminar; mantener presionado para renombrar (`appLongPress`, 500ms, con vibración háptica si está disponible).

### Formulario de nueva tarea (como Envía plata)
- Sin tab bar. Arriba, flecha atrás (`arrow-back-outline`); luego título grande y los campos apilados con `gap-3`.
- La fila "crear otra" es un `AppListItem variant="outline"` con `AppToggle` en el slot `end`, igual que "Guardar como favorito".
- `AppButton variant="primary" block` fijo abajo (`ion-footer` sin borde, padding 16px), deshabilitado hasta que el formulario sea válido.

### Modales
- `ion-modal` tipo hoja (`breakpoints [0, 0.5]`, `initialBreakpoint 0.5`), fondo blanco, `rounded-t-2xl`, título `text-xl font-bold`, acciones con `AppButton` (primaria abajo, secundaria `outline` encima).
- Para acciones destructivas, el botón primario lleva fondo `nequi-danger` y no magenta.

### Estados
- **Cargando:** `ion-spinner name="crescent"` color primary, centrado. Nunca una pantalla en blanco.
- **Vacío:** `AppEmptyState` (los textos están en `funcionalidades` y en `voz-de-marca`).
- **Sonido:** al completar una tarea suena `src/assets/sounds/awo.mp3` con `SoundService` (`core/feedback/`). Los sonidos van en `src/assets/sounds/`, no en `resources/` (esa carpeta es solo para el ícono y el splash de Cordova y no entra al build).
- **Confirmación:** `ion-toast` abajo, encima de la barra, fondo `nequi-ink`, texto blanco, duración 2s.

## Checklist antes de entregar UI

- [ ] Solo tokens; sin hex sueltos en los componentes.
- [ ] Zonas táctiles de 48px o más; checkbox de tarea grande.
- [ ] Los componentes de `shared/ui/` no tienen márgenes externos.
- [ ] Hay estados de carga y de vacío.
- [ ] Iconos con `aria-hidden="true"` o con `aria-label` si son el único contenido de un botón.
- [ ] Los textos siguen `voz-de-marca`.

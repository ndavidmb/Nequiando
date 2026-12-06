---
name: pruebas
description: Estrategia de pruebas y TDD de Nequiando (Vitest con el builder de Angular para unitarias, Testing Library para componentes, Playwright para e2e). Úsala SIEMPRE antes de escribir o cambiar un *.spec.ts o un archivo de e2e/; al implementar un store, una función pura, un componente o un page (se empieza por la prueba); al corregir un bug (primero la prueba que lo reproduce); o cuando se pregunte qué probar, cómo probarlo o cómo correr las pruebas.
---

# Pruebas de Nequiando

Fuente: `work-progress/test-driven-development.md`. Si este skill y ese documento difieren, pregunta y actualiza los dos.

Qué debe pasar en cada caso → `funcionalidades`. Dónde va cada archivo y la API de los stores → `arquitectura`. Textos exactos para los selectores → `voz-de-marca`.

## Herramientas

| Tipo | Framework | Dónde | Comando |
|---|---|---|---|
| Unitarias y de componente | Vitest (builder `@angular/build:unit-test`, jsdom) | `*.spec.ts` al lado del archivo que prueba | `npm run test:unit` · `npm run test:unit:watch` |
| Componentes (dumb y pages) | Testing Library (`@testing-library/angular`, `@testing-library/user-event`, `@testing-library/jest-dom`) sobre Vitest | `*.component.spec.ts` / `*.page.spec.ts` | `npm run test:unit` |
| End to end | Playwright (proyecto `Mobile Chrome`, Pixel 7) | `e2e/*.spec.ts` | `npm run test:e2e` |
| Todo | | | `npm test` |

- Vitest corre con globals: `describe`, `it`, `expect`, `beforeEach` y `vi` no se importan.
- `src/test-setup.ts` agrega polyfills de jsdom (por ejemplo `matchMedia`). Si un componente de Ionic falla por una API del navegador que falta, el polyfill va ahí, no en el spec.
- Testing Library está instalado como devDependency (`@testing-library/angular`, `dom`, `user-event` y `jest-dom`). `src/test-setup.ts` importa `@testing-library/jest-dom/vitest`, que habilita `toBeInTheDocument`, `toBeChecked`, `toBeDisabled`, etc. sin importarlos en cada spec.
- Playwright levanta `npm start` en el puerto 4200 y reutiliza un servidor que ya esté corriendo.

## Ciclo TDD

1. **Rojo:** escribe la prueba del criterio de aceptación (de `funcionalidades`) y córrela. Debe fallar por la razón esperada, no por un error de compilación o de import.
2. **Verde:** escribe el código mínimo para que pase.
3. **Refactor:** limpia el código con las pruebas en verde. No agregues comportamiento en este paso.
4. Repite por cada criterio. Un bug se corrige igual: primero la prueba que lo reproduce.

Orden dentro de una funcionalidad, igual al flujo de `arquitectura`: función pura o store → dumb component → page → e2e.

## Pirámide

| Nivel | Qué cubre | Peso |
|---|---|---|
| Funciones puras (`task-grouping.ts`, `shared/utils/date.ts`, normalización de texto) | Agrupación por día, comparación sin mayúsculas ni tildes, formato DD/MM/AAAA | Alto |
| Stores (`TaskStore`, `CategoryStore`) con storage falso | Todas las reglas de negocio y la persistencia | Alto |
| Dumb components | Que pinten sus `input()` y emitan sus `output()` | Medio |
| Pages | Que conecten store y `ui/`; solo los casos que no cubre el e2e | Bajo |
| E2E | Los 7 casos obligatorios, de punta a punta | Uno por caso |

## Casos obligatorios de la prueba técnica

Cada caso tiene pruebas unitarias del store y un e2e. Al terminar un caso, verifica que los dos estén en verde.

| # | Caso | Unitarias (store) | E2E |
|---|---|---|---|
| 1 | Creación de tareas | `TaskStore.add`: ignora títulos vacíos o de solo espacios; recorta espacios; fecha por defecto hoy; crea la categoría si no existe; actualiza la última usada; persiste | Crear tarea desde "Crea una tarea", ver el toast y la tarea bajo "Hoy" |
| 2 | Eliminación de una tarea | `remove(id)` quita solo esa tarea y persiste | Deslizar de derecha a izquierda, tocar "Eliminar", ver "Tarea eliminada" y que la tarea ya no está |
| 3 | Marcar como completada | `toggle(id)` alterna `completed`; se puede desmarcar; la tarea no cambia de grupo. En `TasksPage`, suena solo al completar (`SoundService` falso) | Tocar el checkbox con nombre `Completar «{tarea}»` y ver que pasa a `Marcar «{tarea}» como pendiente` |
| 4 | Creación de una categoría | `ensure`: crea con el texto recortado; "cafe" reutiliza "Café"; no duplica | Crear tarea con categoría nueva y verla en la tab Categorías y en los chips |
| 5 | Eliminar categoría moviendo sus tareas | `deleteCategory(name, destino)`: mueve a otra categoría o a `null` ("Sin categoría"); quita la categoría; resetea el filtro si era el activo; limpia la última usada si coincide | Deslizar la categoría, elegir "Pasarlas a otra categoría" y comprobar las tareas en el destino |
| 6 | Eliminar categoría y sus tareas | `deleteCategory(name)`: borra la categoría y solo sus tareas; las demás quedan intactas | Elegir "Eliminarlas también" y comprobar que esas tareas ya no aparecen |
| 7 | Mostrar solo las tareas de una categoría | `setFilters({ category })` deja en `visibleTasks` solo esa categoría; "Todas" (`null`) muestra todo; se combina con texto y día | Tocar un chip y ver solo sus tareas; tocar "Todas" y ver todas |

Las demás reglas de `funcionalidades` (renombrar categoría, agrupación por día, estados vacíos, "Crear otra después de esta") se prueban con unitarias aunque no sean casos obligatorios.

## Perspectiva del usuario (Testing Library)

Fuente: `work-progress/test-driven-development.md`. Las pruebas de componentes y de e2e verifican lo que el usuario ve y hace, no la implementación.

- **Componentes con `render`, no con `TestBed.createComponent`.** `render(Componente, { inputs, on, providers })` de `@testing-library/angular` y consultas con `screen`.
- **Interacción con `userEvent`**, no llamando métodos del componente ni emitiendo outputs a mano: `const user = userEvent.setup(); await user.click(...)`, `await user.type(...)`, `await user.keyboard('{Enter}')`.
- **Prioridad de consultas** (la misma en Testing Library y en Playwright):
  1. `getByRole` con `name` (botones, checkbox, tabs, encabezados).
  2. `getByLabelText` (Playwright: `getByLabel`) para campos.
  3. `getByPlaceholderText` y `getByText` para textos sin rol.
  4. `getByTestId` solo como último recurso, y con un comentario de por qué.
- **Nunca** consultes por clases de Tailwind, por selectores de Ionic (`ion-item`) ni por `By.directive`, ni leas propiedades internas del componente (`componentInstance.algo`).
- `getBy*` para lo que debe estar, `queryBy*` para afirmar que **no** está, `findBy*` para lo que aparece de forma asíncrona (toasts, datos tras `load()`).
- Los nombres accesibles salen del catálogo de `voz-de-marca`. Si una consulta por rol no encuentra el elemento, el arreglo es agregar el `aria-label` o el rol correcto al componente, no cambiar la consulta. Así las pruebas también vigilan la accesibilidad.
- **Componentes de Ionic en jsdom:** sus web components no se hidratan del todo, así que roles y estados internos (`ion-checkbox`, `ion-toggle`) pueden no existir. Los componentes de `shared/ui/` deben exponer `role`, `aria-label` y `aria-checked` en un elemento propio o en el host para que la consulta funcione en jsdom. Si aun así no es posible, ese comportamiento se cubre en el e2e y se anota en el spec.
- Stores y funciones puras no tienen UI: se prueban con `TestBed.inject` y llamadas directas, sin Testing Library.

## Convenciones de unitarias

- **Nombres en español**, en presente y describiendo el comportamiento: `it('reutiliza «Café» cuando se escribe «cafe»')`. Un `describe` por método o regla.
- **Arrange, act, assert** en ese orden, separados por una línea en blanco.
- **Un comportamiento por `it`.** Varios `expect` están bien si verifican el mismo comportamiento.
- **Storage falso:** sustituye `StorageService` por `MemoryStorage` (en [references/plantillas.md](references/plantillas.md)). Nunca uses IndexedDB real en unitarias.
- **Persistencia:** los stores guardan sin esperar (`void this.repo.save(...)`). Después de una mutación, llama `await flush()` y verifica lo que quedó en `MemoryStorage`, porque guardar es parte de la regla.
- **Fechas deterministas:** las funciones puras reciben `now` como parámetro (`groupByDay(tasks, now)`). En stores y componentes, usa `vi.useFakeTimers({ toFake: ['Date'] })` + `vi.setSystemTime(new Date(2026, 11, 5))` y `vi.useRealTimers()` en `afterEach`. Falsea solo `Date`: si falseas también `setTimeout`, el helper `flush()` se queda colgado. Fechas siempre `YYYY-MM-DD` locales; nunca `new Date('2026-12-05')`, que es UTC.
- **Constructores de datos:** usa `aTask({ ... })` para crear tareas con valores por defecto y sobrescribir solo lo relevante, y `manyTasks(n)` para volumen. Los dobles y constructores compartidos viven en `src/testing/` y solo los importan los `*.spec.ts`.
- **Dumb components:** `render(..., { inputs: { task }, on: { toggled: spy } })`, interacción con `userEvent` y `expect(spy).toHaveBeenCalledWith(...)`. El `on` no tipa los `xChange` de un `model()`: para esos usa render por plantilla (`render('<app-input (valueChange)="spy($event)" />', { imports, componentProperties: { spy } })`).
- **Modales de `ui/`:** asigna un doble a mano (`fixture.componentInstance.modal = { dismiss } as unknown as HTMLIonModalElement`) y verifica `dismiss(data, role)`.
- **Pages:** `render` con `providers` que incluyan los stores reales con storage falso (o un store falso si solo verificas la conexión), y `findBy*` para esperar a que termine `load()`. `ModalController` y `ToastController` se reemplazan con `vi.fn()`.
- No pruebes Ionic ni Angular (que `ion-checkbox` cambie de estado); prueba tu código.

## Convenciones de e2e

- **Estado limpio:** Playwright abre un contexto nuevo por prueba, así que IndexedDB empieza vacío. No dependas del orden entre pruebas.
- **Datos por la UI:** crea las tareas y categorías con el helper `createTask` (en las plantillas), no escribiendo en IndexedDB.
- **Selectores por rol y texto visible**, con los textos de `voz-de-marca`: `getByRole('button', { name: 'Crear tarea' })`, `getByLabel('¿Qué tienes pendiente?')`. Nada de clases CSS ni `nth()` salvo como último recurso. Si un elemento no tiene nombre accesible, agrégale el `aria-label` del catálogo en vez de buscarlo por CSS.
- **Gestos:** deslizar se simula con toques reales por CDP (`Input.dispatchTouchEvent`) en `swipeLeft` (de derecha a izquierda), porque en el dispositivo táctil emulado Ionic ignora el mouse; 100 px revelan la opción sin llegar al deslizamiento completo. Mantener presionado usa `page.mouse` en `longPress` (eventos de puntero). No los repitas en cada prueba.
- **Audio:** en e2e se sustituye `HTMLMediaElement.prototype.play` con `page.addInitScript` para registrar qué se reprodujo; en unitarias, `vi.spyOn(HTMLMediaElement.prototype, 'play')` (jsdom no implementa audio) o un `SoundService` falso en los pages.
- **Tabs:** Ionic deja en el DOM la página de la otra tab con `.ion-page-hidden`. `row()` busca solo en `.ion-page:not(.ion-page-hidden) > ion-content`, y para cambiar de tab usa `goToTab`, que espera a que termine la transición (si no, las dos páginas cuentan y falla el modo estricto).
- **Toasts:** mientras uno sale, Ionic deja el anterior en el DOM con `aria-hidden`. Verifica un toast solo donde es el único; los helpers esperan otra señal (p. ej. que se cierre "Crea una tarea").
- **Pantallas que entran con animación:** espera una señal de que terminó (p. ej. `toBeFocused()` del primer campo) antes de tocar `ion-toggle`; si no, el toque se pierde.
- **Esperas:** usa los `expect` con reintento de Playwright (`toBeVisible`, `toHaveCount`). Nunca `waitForTimeout` fuera de los helpers de gestos.
- **Un archivo por área:** `e2e/tasks.spec.ts`, `e2e/categories.spec.ts`, `e2e/filters.spec.ts`. Los helpers van en `e2e/helpers.ts`.
- `e2e/app.spec.ts` prueba la plantilla de Ionic ("Tab 1 page"). Reemplázalo cuando exista la página de tareas.

## Rendimiento

Ver la sección "Rendimiento" de `work-progress/technical-arquitecture.md`. Las funciones de agrupación y filtrado llevan una prueba con 10.000 tareas generadas por `manyTasks(n)` que verifica el resultado (orden y cantidad por grupo), no el tiempo. Los tiempos se miden con DevTools, no en Vitest, porque varían entre máquinas.

## Antes de dar algo por terminado

1. `npm run test:unit` en verde.
2. `npm run test:e2e` en verde para los casos que tocaste.
3. `npm run lint` en verde (los specs también pasan por ESLint y Prettier).
4. No quedan `it.only`, `describe.only` ni `test.only`; en CI fallan por `forbidOnly`.
5. Si una prueba se salta con `.skip`, explica el motivo en un comentario y avísale al usuario.

Plantillas (storage falso, constructores de datos, specs de store, función pura, dumb component y page con Testing Library, helpers y specs de e2e): [references/plantillas.md](references/plantillas.md).

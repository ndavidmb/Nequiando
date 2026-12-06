---
name: arquitectura
description: Arquitectura y organización de carpetas de Nequiando (Ionic 9 + Angular 22 standalone + Tailwind v4 + Cordova + @ionic/storage). Úsala SIEMPRE antes de crear, mover o renombrar archivos en src/app; al agregar un page, componente, store, repositorio, modelo, servicio o ruta; al decidir si algo es smart o dumb, si va en shared o en una feature; o cuando se pregunte dónde va algo o cómo fluye el estado.
---

# Arquitectura de Nequiando

App de tareas con categorías. Arquitectura **screaming**: la carpeta `features/` grita el dominio (`tasks`, `categories`), y dentro de cada feature se separa por capa.

Skills relacionadas: qué hace cada pantalla → `funcionalidades`; cómo se ve cada componente → `sistema-diseno`; cómo se escriben los textos → `voz-de-marca`.

## Estructura objetivo

```
src/app/
├── core/                         # Singletons transversales, sin UI de negocio
│   ├── storage/
│   │   └── storage.service.ts    # Única puerta a la persistencia (@ionic/storage)
│   └── feedback/
│       ├── toast.service.ts      # Toasts de marca; uno a la vez (el nuevo cierra el anterior)
│       └── sound.service.ts      # Efectos de sonido (src/assets/sounds/); los llama el page
├── shared/                       # Reutilizable y agnóstico al dominio
│   ├── ui/                       # Dumb components de marca: app-button/, app-input/, app-checkbox/,
│   │                             #   app-toggle/, app-calendar/, app-list-item/, app-input-autocomplete/,
│   │                             #   app-empty-state/, app-long-press.directive.ts
│   └── utils/                    # Funciones puras (fechas, normalización de texto)
├── features/
│   ├── tasks/
│   │   ├── data-access/          # task.model.ts, task.repository.ts, task.store.ts, task-grouping.ts
│   │   ├── ui/                   # task-filters/, task-list/, task-item/, task-form/
│   │   ├── pages/
│   │   │   ├── tasks/            # Lista con filtros (tab)
│   │   │   └── new-task/         # Formulario de creación (pantalla completa, fuera de tabs)
│   │   └── tasks.routes.ts
│   └── categories/
│       ├── data-access/          # category.repository.ts, category.store.ts
│       ├── ui/                   # category-list/, category-delete-modal/, category-rename-modal/
│       ├── pages/categories/
│       └── categories.routes.ts
├── shell/                        # ion-tabs + barra flotante + botón de acción (antes tabs/)
├── app.component.ts
└── app.routes.ts
```

`tab1`, `tab2`, `tab3` y `explore-container` son la plantilla de Ionic: se eliminan al crear las features reales. `tabs/` se renombra a `shell/`.

## Rutas

```
/tareas            → shell › TasksPage        (tab)
/categorias        → shell › CategoriesPage   (tab)
/tareas/nueva      → NewTaskPage              (pantalla completa, sin tab bar, con flecha atrás)
/mantenimiento     → MaintenancePage          (pantalla completa, sin tab bar; flag maintenance_mode)
''                 → redirect a /tareas
```

- Todo page está atado a una ruta y se carga con `loadComponent`. Si no tiene ruta, no es un page: es un componente de `ui/`.
- Cada feature exporta `routes` en `<feature>.routes.ts`. `app.routes.ts` monta `shell` con las tabs y, aparte, `tareas/nueva`, para que el formulario tape la barra inferior.
- Los modales (borrar o renombrar categoría) **no** son rutas: son componentes `ui/` que se abren con `ModalController` desde el page.
  - `main.ts` usa `provideIonicAngular({ useSetInputAPI: true })` para que `componentProps` llegue a los `input()` de signals.
  - El modal no inyecta `ModalController`: declara `modal?: HTMLIonModalElement` (Ionic lo asigna) y cierra con `this.modal?.dismiss(data, 'confirm')`. El page espera `onWillDismiss()`.
  - Si una regla del modal vive en un store (p. ej. validar un nombre), el page se la pasa como función por `input()`.
- Para limpiar un campo desde el padre, escribe en el `model` del hijo (`viewChild(AppInputComponent).value.set('')`): si el padre solo hace `signal.set('')` antes de que haya corrido un ciclo con el texto escrito, el binding no ve el cambio.
- Un valor inicial que llega de un store asíncrono (p. ej. la última categoría) va con `linkedSignal(() => store.algo())`, no con `load().then(set)`: así no pisa lo que el usuario ya escribió.

## Smart vs. dumb

| | Smart (page) | Dumb (componente `ui/` y `shared/ui/`) |
|---|---|---|
| Inyecta stores, `Router`, `ModalController`, `ToastController` | Sí | **No** |
| Recibe datos | Lee signals del store | `input()` / `model()` |
| Comunica acciones | Llama métodos del store | `output()` |
| Contenido interno | Compone componentes | `<ng-content>` con slots (`select="[slot=end]"`, etc.) |
| Lógica | Orquesta: decide qué hacer con un evento | Solo lógica visual (qué clase, qué icono) |

Ejemplo: `TaskItemComponent` emite `toggled` y `removed`; `TasksPage` llama `store.toggle(id)`. Si un componente de `ui/` necesita algo del store, el page se lo pasa por `input()`.

## Capas y regla de dependencias

| Capa | Contiene | Puede importar |
|------|----------|----------------|
| `pages/` | Smart components enrutados | `ui/` y `data-access/` propios, **store** de otra feature, `shared/` |
| `ui/` (feature) | Dumb components del dominio | Modelos de `data-access/`, `shared/` |
| `data-access/` | Modelos, repositorio, store, funciones puras del dominio | `core/`, `shared/utils/`, store de otra feature (ver abajo) |
| `core/` | Servicios globales (`providedIn: 'root'`) | Nada de `features/` |
| `shared/` | Genérico: no sabe qué es una tarea ni una categoría | Nada de `features/` ni `core/` |

- La dependencia va hacia abajo: `pages → ui → data-access → core`. Nunca al revés.
- De otra feature solo se usa su **store**. Nunca sus `ui/` ni `pages/`.
- **Dirección entre stores: `TaskStore → CategoryStore`, nunca al revés.** `TaskStore` crea la categoría al guardar una tarea y es el dueño de las operaciones que tocan los dos lados: renombrar una categoría (actualiza sus tareas) y eliminarla (reasignar o borrar sus tareas). `CategoryStore` no conoce las tareas. Así no hay dependencia circular.
- Solo el repositorio habla con `StorageService`; el store habla con el repositorio.

## Estado con signals

- Un store por feature: `TaskStore` (crear, completar, eliminar, filtrar, operaciones de categoría sobre tareas) y `CategoryStore` (lista de nombres, crear, renombrar, quitar, última categoría usada).
- `signal` privado + `asReadonly()` / `computed()` públicos. Sin NgRx, sin `BehaviorSubject` para estado de UI.
- Los filtros (texto, categoría, día) son signals del `TaskStore`; las vistas derivadas (`visibleTasks`, `groupedTasks`) son `computed`.
- La persistencia es **asíncrona**: cada store expone `status: 'idle' | 'loading' | 'ready'` y un `load()` idempotente que llama el page. La UI muestra el loading mientras `status() !== 'ready'`.
- Cada mutación actualiza primero el signal (UI optimista) y luego guarda con el repositorio.
- Las reglas de negocio viven en el store o en funciones puras de `data-access/` (por ejemplo `task-grouping.ts`), nunca en el componente. Las reglas están en el skill `funcionalidades`.

## Persistencia

- `StorageService` envuelve `@ionic/storage` (IndexedDB en web y en el WebView de Cordova). Crea la instancia una sola vez (`create()`) y expone `get<T>(key, fallback)` / `set(key, value)` asíncronos.
- Claves: `nequiando.tasks`, `nequiando.categories`, `nequiando.lastCategory`.
- Si más adelante se quiere SQLite nativo, se agrega el driver en `StorageService` sin tocar las features.

## Convenciones de código

- Componentes standalone. Selector con prefijo `app-` (kebab-case), clase con sufijo `Page` o `Component`; lo exige ESLint.
- Los componentes de Ionic se importan uno a uno desde `@ionic/angular` en `imports: []`, como en los pages existentes (en Ionic 9 ese es el punto de entrada standalone). Los iconos se registran con `addIcons()` de `ionicons`.
- `ChangeDetectionStrategy.OnPush`, `inject()`, `input()`, `output()`, `model()`, `computed()`, `signal()`.
- Plantillas con `@if`, `@for (...; track item.id)` y `@empty`.
- Archivos `kebab-case.<tipo>.ts` con tipo `page`, `component`, `directive`, `store`, `repository`, `model`, `service`, `routes` o `spec`.
- Modelos como `interface` con `readonly`; actualizaciones inmutables. IDs con `crypto.randomUUID()`.
- Fechas de tarea como `string` `YYYY-MM-DD` en hora local, nunca ISO con hora, para evitar corrimientos de zona horaria. Las funciones de fecha van en `shared/utils/date.ts`.
- Estilos: Tailwind en el HTML; el `.scss` del componente solo para variables `--ion-*` y `::part`. Tailwind no tiene preflight. Tokens y componentes en el skill `sistema-diseno`.
- Textos de UI en español con la voz de Nequi (skill `voz-de-marca`).

## Pruebas

Estrategia completa, TDD y plantillas → skill `pruebas`.

- Cada store, función pura, repositorio y componente lleva su `*.spec.ts` al lado (Vitest con `ng test`).
- Prioridad: reglas del store y funciones puras (agrupación por día, unicidad de categoría, eliminación con reasignación) > dumb components > pages.
- En specs de stores, sustituye `StorageService` por un fake en memoria con `TestBed.overrideProvider`.
- Los flujos completos (crear tarea, filtrar, borrar una categoría con reasignación) van en `e2e/` con Playwright.

## Flujo para agregar una funcionalidad

1. Ubica la historia y sus reglas en el skill `funcionalidades` y el ítem en `work-progress/to-do-list.md`.
2. Modelo y repositorio en `data-access/`; luego el store o la función pura, con la regla y su spec.
3. Si falta un componente de marca, créalo en `shared/ui/` según `sistema-diseno`.
4. Dumb components de la feature en `ui/`.
5. Page que conecta el store con `ui/`, y su ruta.
6. Verifica con `npm run lint` y `npm run test:unit`.
7. Marca el ítem en `work-progress/to-do-list.md` y anota cualquier supuesto nuevo en "Cosas que se asumen".

Plantillas de cada pieza (storage, modelo, repositorio, stores, dumb y smart components, rutas, spec): [references/plantillas.md](references/plantillas.md).

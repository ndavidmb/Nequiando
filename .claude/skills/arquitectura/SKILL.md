---
name: arquitectura
description: Organización de carpetas y arquitectura de Nequiando (Ionic 9 + Angular 22 standalone + Tailwind v4 + Cordova). Úsala SIEMPRE antes de crear o mover archivos en src/app, al agregar una funcionalidad (tareas, categorías, filtros), un page, componente, servicio, store, modelo o ruta, o cuando se pregunte dónde va algo o cómo se estructura el código.
---

# Arquitectura de Nequiando

App de lista de tareas con categorías (alcance en `work-progress/to-do-list.md`).
La organización es **por funcionalidad (feature)** y, dentro de cada una, **por capa**.

## Estructura objetivo

```
src/app/
├── core/                      # Singletons transversales, sin UI de negocio
│   └── storage/
│       └── storage.service.ts # Única puerta a la persistencia
├── shared/                    # Reutilizable y agnóstico al dominio
│   ├── ui/                    # Componentes presentacionales genéricos
│   └── utils/                 # Funciones puras
├── features/
│   ├── tasks/
│   │   ├── data-access/       # task.model.ts, task.repository.ts, task.store.ts
│   │   ├── ui/                # task-item/, task-form/ (presentacionales)
│   │   ├── pages/             # tasks/ (tasks.page.ts|html|scss|spec.ts)
│   │   └── tasks.routes.ts
│   └── categories/            # Misma forma que tasks
├── tabs/                      # Shell de navegación (ion-tabs)
├── app.component.ts
└── app.routes.ts
```

`tab1`, `tab2`, `tab3` y `explore-container` son la plantilla de Ionic: al crear la primera feature real, reemplaza el tab correspondiente y elimina lo que quede sin uso.

## Capas y regla de dependencias

| Capa | Contiene | Puede importar |
|------|----------|----------------|
| `pages/` | Pantallas enrutadas (`*.page.ts`). Orquestan: leen el store, pasan datos a `ui/`, reaccionan a eventos. | `ui/`, `data-access/` propios, `data-access/` de otra feature, `shared/` |
| `ui/` | Componentes presentacionales (`*.component.ts`). Solo `input()`/`output()`; **no** inyectan stores ni servicios. | Modelos de `data-access/`, `shared/` |
| `data-access/` | Modelos, repositorio (persistencia) y store (estado con signals). | `core/`, `shared/utils/` |
| `core/` | Servicios globales (`providedIn: 'root'`). | Nada de `features/` |
| `shared/` | Genérico, sin conocer tareas ni categorías. | Nada de `features/` ni `core/` |

Reglas:
- La dependencia va hacia abajo: `pages → ui → data-access → core`. Nunca al revés.
- Una feature solo usa de otra su **store** (`data-access/*.store.ts`), nunca sus `ui/` ni `pages/`. Ejemplo: `tasks` lee `CategoryStore` para asignar y filtrar por categoría.
- Las reglas de negocio (nombre de categoría único, qué pasa con las tareas al eliminar una categoría) viven en el **store**, no en el componente.
- Solo el repositorio habla con `StorageService`; el store habla con el repositorio.

## Convenciones de código

- Componentes standalone, selector con prefijo `app-` (kebab-case), clase con sufijo `Page` o `Component` (lo exige ESLint).
- Componentes de Ionic importados uno a uno desde `@ionic/angular` en `imports: []`, como en los pages existentes.
- `ChangeDetectionStrategy.OnPush`, `inject()` en lugar de inyección por constructor, `input()` / `output()` / `computed()` / `signal()`.
- Control de flujo nuevo en plantillas: `@if`, `@for (...; track item.id)`, `@empty`.
- Estado con signals en el store: `signal` privado + `asReadonly()` / `computed()` públicos. No usar NgRx ni `BehaviorSubject` para estado de UI.
- Rutas con `loadComponent` (lazy). Cada feature exporta `routes` en `<feature>.routes.ts` y se monta desde `tabs/tabs.routes.ts`.
- Nombres de archivo: `kebab-case.<tipo>.ts` con tipo `page`, `component`, `store`, `repository`, `model`, `service`, `routes`, `spec`.
- Estilos: Tailwind primero en el HTML; `.scss` del componente solo para lo que Tailwind no cubre (variables `--ion-*`, `::part`). Tailwind no tiene preflight: no asumas el reset de Tailwind.
- IDs con `crypto.randomUUID()`. Modelos como `interface` con `readonly`, actualizaciones inmutables.
- Textos de UI en español.

## Pruebas

- Cada store, repositorio y componente lleva su `*.spec.ts` al lado (Vitest vía `ng test`).
- Prioridad: lógica de negocio del store > componentes `ui/` > pages.
- Flujos de usuario completos (agregar tarea, filtrar por categoría) en `e2e/` con Playwright.

## Flujo para agregar una funcionalidad

1. Ubica el ítem en `work-progress/to-do-list.md`.
2. Modelo y repositorio en `data-access/`, luego el store con la regla de negocio y su spec.
3. Componentes `ui/` presentacionales.
4. Page que conecta store y `ui/`; ruta en `<feature>.routes.ts`.
5. Verifica con `npm run lint` y `npm run test:unit`.
6. Marca el ítem en `work-progress/to-do-list.md` y anota ahí cualquier supuesto nuevo en "Cosas que se asumen".

Plantillas de cada pieza (modelo, storage, repositorio, store, componente ui, page, rutas, spec): ver [references/plantillas.md](references/plantillas.md).

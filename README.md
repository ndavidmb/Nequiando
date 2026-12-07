# Nequiando

App de tareas con categorías, inspirada en la experiencia de Nequi. Las tareas se guardan en el celular (sin backend) y se agrupan por día.

**Stack:** Ionic 9 · Angular 22 (standalone, zoneless, signals) · Tailwind CSS v4 · Cordova (Android e iOS) · `@ionic/storage` · Firebase Remote Config · Vitest + Testing Library · Playwright.

---

## Cómo ejecutar la aplicación

### Requisitos

- Node.js 24 o superior y npm.
- Para Android: Android Studio, Android SDK y JDK 17.
- Para iOS (solo macOS): Xcode y CocoaPods.

No hace falta instalar nada global: Ionic y Cordova se usan con `npx` desde las dependencias del proyecto.

### En el navegador

```bash
npm install
npm start            # ng serve -> http://localhost:4200
```

Para ver la app como en un celular, abre las herramientas de desarrollo del navegador y activa la vista de dispositivo móvil.

### En un dispositivo o emulador (Cordova)

Las plataformas `android` e `ios` ya están agregadas en el repositorio.

```bash
npx ionic cordova run android            # compila e instala en el dispositivo o emulador
npx ionic cordova run android -l         # con live reload
npx ionic cordova build android --prod   # build de producción

npx ionic cordova run ios                # requiere macOS y Xcode
npx ionic cordova build ios --prod
```

- Configuración nativa: `config.xml`.
- Iconos y splash: `resources/`.
- La salida web se genera en `www/`.

### Scripts

| Comando                   | Qué hace                                                    |
| ------------------------- | ----------------------------------------------------------- |
| `npm start`               | Servidor de desarrollo en `http://localhost:4200`.          |
| `npm run build`           | Build de producción en `www/`.                              |
| `npm test`                | Pruebas unitarias y luego e2e.                              |
| `npm run test:unit`       | Pruebas unitarias (Vitest) una sola vez.                    |
| `npm run test:unit:watch` | Pruebas unitarias en modo watch.                            |
| `npm run test:e2e`        | Pruebas e2e (Playwright). Levanta `npm start` si no corre.  |
| `npm run lint`            | ESLint, chequeo de tipos de `e2e/` y Prettier.              |
| `npm run lint:fix`        | Corrige lo que ESLint y Prettier puedan arreglar solos.     |

La primera vez que corras las pruebas e2e instala el navegador de Playwright:

```bash
npx playwright install chromium
```

### Modo mantenimiento (feature flag)

La app lee el flag `maintenance_mode` desde Firebase Remote Config. Si está en `true`, la app lleva al usuario a la pantalla `/mantenimiento` (sin barra de tabs). Por defecto es `false`, así que la app funciona igual sin conexión o si Firebase no responde. El valor se vuelve a consultar como máximo una vez por minuto.

---

## Funcionalidades

**Tareas**
- Crear una tarea con solo el nombre; la fecha por defecto es hoy y se puede cambiar con un calendario.
- Asignar una categoría escribiéndola: si no existe, se crea. Se recuerda la última categoría usada.
- Marcar como completada (con sonido) y eliminar deslizando de derecha a izquierda.
- Lista agrupada por día: Hoy, Mañana, Ayer y luego por fecha.
- Filtros por texto (con espera de 250 ms), categoría y fecha.

**Categorías**
- Crear, renombrar (manteniendo presionada la categoría) y eliminar (deslizando).
- Al eliminar una categoría con tareas, se elige entre pasarlas a otra categoría (por defecto "Sin categoría") o borrarlas junto con la categoría.

**Mantenimiento**
- Pantalla de mantenimiento controlada de forma remota con un feature flag.

---

## Cambios realizados

El proyecto parte de la plantilla `tabs` de Ionic Angular. Sobre ella se hicieron estos cambios (el detalle está en el historial de Git, con commits en formato Conventional Commits):

### Base del proyecto
- Se eliminó la plantilla de tabs de ejemplo de Ionic.
- Se integró Tailwind CSS v4 (sin preflight, para no chocar con los estilos de Ionic). Las capas CSS se ordenan para que las utilidades de Tailwind ganen sobre Ionic. Entrada: `src/tailwind.css`; PostCSS: `.postcssrc.json`.
- Se agregaron `@ionic/storage` para guardar los datos en el dispositivo y la fuente Manrope.
- Se agregaron las plataformas Cordova de Android e iOS.

### Arquitectura
Se organizó el código por funcionalidad (*screaming architecture*):

```
src/app/
├── core/          # Servicios únicos: storage, feature flags, toast, sonido, config de Firebase
├── shared/        # UI genérica (AppButton, AppInput, AppCalendar, ...) y utilidades puras
├── features/
│   ├── tasks/       # data-access (modelo, repositorio, store), ui, pages
│   ├── categories/  # misma estructura
│   └── maintenance/
├── shell/         # Barra de tabs inferior y rutas hijas
└── app.routes.ts
```

- **Componentes smart y dumb:** los *pages* (atados a una ruta) usan los stores; los componentes de `ui/` y `shared/ui/` solo reciben datos y emiten eventos.
- **Estado con signals:** `TaskStore` y `CategoryStore` exponen el estado como signals de solo lectura y derivan con `computed` la lista filtrada, la agrupación por día y los conteos por categoría. Las operaciones que tocan tareas y categorías a la vez (renombrar o eliminar categoría) viven en `TaskStore`.
- **Persistencia:** los repositorios son la única capa que habla con `StorageService`, que envuelve `@ionic/storage`.
- **Feature flags:** `FeatureFlagsService` oculta Firebase Remote Config detrás de un signal `flags`. Si se cambia de proveedor, solo se modifica ese archivo.

### Rendimiento
- Aplicación zoneless con `ChangeDetectionStrategy.OnPush` en todos los componentes.
- Rutas con carga diferida (`loadChildren`).
- `track` por id en todas las listas y filtros derivados con `computed`, sin copias del estado.
- Espera de 250 ms en el filtro de texto antes de filtrar.
- Solo se importan los componentes de Ionic y los íconos que se usan.

### Diseño y textos
- Tema claro inspirado en Nequi: magenta, inputs con fondo rosado, tarjetas blancas y barra inferior flotante.
- Componentes de marca reutilizables: `AppButton`, `AppInput`, `AppCheckbox`, `AppToggle`, `AppCalendar`, `AppListItem`, `AppInputAutocomplete`, `AppEmptyState`.
- Todos los textos visibles siguen la voz de marca de Nequi (cercana, en tuteo y en español de Colombia).

### Feature flag de mantenimiento
- Se agregó Firebase Remote Config y la pantalla `/mantenimiento`.
- Corrección: el shell leía el flag una sola vez al abrirse, antes de que Firebase respondiera, así que nunca veía el `true`. Ahora reacciona al signal del flag con un `effect` y navega a mantenimiento en cuanto el valor llega.
- Corrección: la clave del flag estaba mal escrita (`manteinance_mode`) y su valor por defecto era `true`. Ahora es `maintenance_mode` con valor por defecto `false`.
- Si el flag está apagado y alguien entra a `/mantenimiento`, se le redirige a `/tareas`.

### Pruebas
- Unitarias con Vitest (builder de Angular) y Testing Library para componentes; un storage en memoria y *builders* de tareas para los specs.
- E2E con Playwright en un perfil móvil (Pixel 7) que cubren tareas, categorías, filtros y el modo mantenimiento. Las respuestas de Remote Config se simulan sin red.

---

## Supuestos

1. Una tarea tiene como máximo una categoría.
2. Una categoría solo tiene un nombre, y ese nombre es único (es su clave).
3. Al eliminar una categoría con tareas, la opción preseleccionada es pasarlas a "Sin categoría", porque es la que no borra nada.
4. La pista "Mantén presionada una categoría para cambiarle el nombre" se muestra siempre que haya categorías.
5. Solo se ve un toast a la vez: uno nuevo reemplaza al anterior.

## Pendiente para próximas versiones

1. Virtual scroll en la lista de tareas (`@angular/cdk/scrolling`) y estado normalizado con índices, para volúmenes grandes.
2. Mensajes de error cuando falla guardar o cargar datos.
3. Renombrar una categoría sin gesto, para accesibilidad con teclado o lector de pantalla.

## Documentación adicional

La carpeta [`work-progress/`](work-progress/) tiene las historias de usuario, la arquitectura técnica, las ideas de UX, la identidad de marca y la estrategia de pruebas.

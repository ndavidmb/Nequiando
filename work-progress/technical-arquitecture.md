# Arquitectura técnica.
La arquitectura que se va a manejar es la arquitectura screaming-architecture que se compondrá de la siguiente manera:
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
├── app.component.ts
└── app.routes.ts
```

Patrones de diseño implementados:
1. Utilizar smart and dump components para sacar la lógica presentacional de los pages.
2. Los pages deben estar obligatoriamente atados a una ruta.
3. Los componentes, AppInput, AppCheckbox, AppButton, AppCalendar, AppListItem, AppInputAutocomplete, deben quedar sin estilo y aparte: serán dump components que emitirán sus eventos y serán presentacionales, usaran Slots para recibir su contenido interno.
4. La gestión del estado se realizara utilizando signals. Y estará organizado de la siguiente forma.
  4.1. El TasksStore, que gestionará cuando se crea una tarea, se completa, o se elimina.
  4.2. El CategoryStore, que gestionará cuando se crea una categoría, se edita o se elimina.
    4.2.1. Si el usuario elimina una categoría que tiene tareas tiene dos opciones, borra la categoría y sus tareas. O reasigna una categoría a sus tareas.
5. Pages
  5.1. Pagina de tareas: Encargada de mostrar las tareas utilizando dumpcomponents para separar por grupos su lógica visual, utilizando los stores para obtener la información de las tareas y categorías, esta vista estará organizada con una lista de tareas, las tareas estarán separadas por día con un divider que tendrá -hoy-, -mañana-, -ayer-, -antiguas-, y a partir de ahí - MM/DD/AAAA -, a la derecha un checkbox para marcarlas como completadas. Si hago el gesto de deslizar de derecha a izquierda puedo eliminar la tarea; al completarla suena un audio (awo). En la parte superior estarán los filtros: categoría, calendario, texto.
    5.1.2. Separar la vista con componentes: Filtros, lista de tareas, tarea (componente concreto TaskItemComponent).
  5.2. Página de categorías. Una lista de las categorías que se puede deslizar de derecha a izquierda y eliminar, o se puede mantener presionada y renombrar. Al eliminar debe consultar si desea reasignar categoría a las tareas o eliminarlas.
    5.2.1. Separar la vista con componentes, componentes de modales: confirmación, reasignación, lista.
6. Servicios
  6.1. StorageService: Para este caso concreto usará @ionic/storage para almacenar la información en local.

## Detalles técnicos.
1. Considero que no es necesario hacer las categorías complejas, puede ser una lista de string que va almacenando los nombres como KEY única, la opción de eliminar categoría usa TasksStore.
2. Trato de utilizar un diseño minimalista, tratando de evitar muchas pantallas y muchos clicks para el usuario.
3. Para agrupar las tareas por categoría usar Object.groupBy de javascript.
4. Usar feature-flags como servicio, sin que se entienda que es Firebase Config, así si se utiliza una futura librería de los feature-flags se puede actualizar solo este archivo, haciendo todo lo relacionado a la librería privado usando encapsulación, y exponiendo solo los feature flags como signal.

## Rendimiento.
Principio: con muchas tareas el cuello de botella es el render del DOM y la persistencia, no las iteraciones. Recorrer 10.000 tareas toma ~1 ms; pintar 10.000 `ion-item` toma segundos. Prioridad: virtual scroll → `track` + OnPush/computed → persistencia → estado normalizado e índices → lazy routes.

### 1. Carga inicial.
1. Lazy loading de rutas con `loadComponent` / `loadChildren` en `tasks.routes.ts` y `categories.routes.ts`.
2. Aplicación zoneless y `ChangeDetectionStrategy.OnPush` en todos los componentes, apoyados en signals.
3. No bloquear el arranque con el storage: pintar primero el esqueleto o el empty state y cargar las tareas en paralelo.
4. Importar solo los componentes standalone de Ionic que se usan y registrar solo los íconos usados con `addIcons`.
5. Definir `budgets` en `angular.json` y revisar el bundle con `ng build --stats-json`.

### 2. Manejo de grandes cantidades de tareas.
1. Virtualizar la lista con `cdk-virtual-scroll-viewport` (`@angular/cdk/scrolling`). La lista agrupada por día se aplana a un solo arreglo de items `{ type: 'header', label } | { type: 'task', task }` para que el virtual scroll maneje dividers y tareas.
2. Usar siempre `track task.id` en los `@for`.
3. Derivar con `computed` en cadena, sin guardar copias filtradas en el estado:
   - `filtered = computed(() => applyFilters(tasks(), filters()))`
   - `grouped = computed(() => groupByDay(filtered()))`
4. Debounce de ~250 ms en el filtro de texto antes de escribir en el signal.
5. Persistencia: no reescribir todo el arreglo en cada cambio. Agrupar escrituras con debounce y utilizar `@ionic/storage` (IndexedDB/SQLite).

### 3. Índices y algoritmos.
1. Estado normalizado en el TasksStore: `{ ids: string[], entities: Map<string, Task> }`. Completar o eliminar en O(1) en lugar de `findIndex` O(n).
2. Índice por categoría `Map<string, Set<string>>` (categoría → ids). Lo usan el filtro por categoría y la eliminación o reasignación de categorías sin recorrer todas las tareas.
3. `ids` siempre ordenado por fecha; inserción con búsqueda binaria O(log n). Así no se hace `sort` en cada cambio.
4. `dayKey: 'YYYY-MM-DD'` precalculado al crear la tarea. La etiqueta (hoy, mañana, ayer, antiguas, MM/DD/AAAA) se deriva al renderizar y no se guarda.
5. `searchText` precalculado (minúsculas, sin tildes) para el filtro de texto.
6. Filtros en una sola pasada, empezando por el más selectivo (categoría desde el índice).
7. Agrupación por día con un recorrido lineal sobre `ids` ya ordenados, cortando grupo cuando cambia el `dayKey`. Reemplaza a `Object.groupBy` (punto 3 de detalles técnicos), que crea un objeto nuevo en cada cálculo y no garantiza el orden de los grupos.
8. Contadores de completadas y pendientes mantenidos en el store, no recalculados recorriendo la lista.
9. Fuera de alcance: tries, árboles de intervalos u otras estructuras avanzadas; son sobreingeniería para este volumen.

### 4. Minimización del uso de memoria.
1. La virtualización es la mayor ganancia: menos nodos DOM e instancias de componentes.
2. Actualizaciones inmutables que reutilizan los objetos no modificados (copias superficiales, no profundas).
3. No guardar en la tarea datos derivables (etiqueta del día, estado del filtro).
4. Liberar suscripciones con `takeUntilDestroyed` y limpiar los listeners de gestos (swipe).

### 5. Medición.
1. Script que genera 10.000 tareas de prueba.
2. Medición antes y después con Chrome DevTools (Performance y Memory) y Lighthouse.
3. Documentar resultados y decisiones en el README.

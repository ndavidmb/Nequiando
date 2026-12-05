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
  5.1. Pagina de tareas: Encargada de mostrar las tareas utilizando dumpcomponents para separar por grupos su lógica visual, utilizando los stores para obtener la información de las tareas y categorías, esta vista estará organizada con una lista de tareas, las tareas estarán separadas por día con un divider que tendrá -hoy-, -mañana-, -ayer-, -antiguas-, y a partir de ahí - MM/DD/AAAA -, a la derecha un checkbox para marcarlas como completadas. Si hago el gesto de deslizar a la derecha puedo eliminar la tarea. En la parte superior estarán los filtros: categoría, calendario, texto.
    5.1.2. Separar la vista con componentes: Filtros, lista de tareas, tarea (componente concreto TaskItemComponent).
  5.2. Página de categorías. Una lista de las categorías que se puede deslizar a la derecha y eliminar, o se puede mantener presionada y renombrar. Al eliminar debe consultar si desea reasignar categoría a las tareas o eliminarlas.
    5.2.1. Separar la vista con componentes, componentes de modales: confirmación, reasignación, lista.
6. Servicios
  6.1. StorageService: Para este caso concreto usará @capacitor/preferences para almacenar la información en local.

## Detalles técnicos.
1. Considero que no es necesario hacer las categorías complejas, puede ser una lista de string que va almacenando los nombres como KEY única, la opción de eliminar categoría usa TasksStore.
2. Trato de utilizar un diseño minimalista, tratando de evitar muchas pantallas y muchos clicks para el usuario.


---
name: funcionalidades
description: Historias de usuario, reglas de negocio y especificación de pantallas de Nequiando (tareas, categorías, filtros, agrupación por día, formulario de creación, eliminación con reasignación). Úsala SIEMPRE que vayas a implementar, probar o cambiar el comportamiento de una tarea, una categoría, un filtro o una pantalla; al escribir specs o e2e; o cuando se pregunte qué debe pasar en un caso concreto.
---

# Funcionalidades de Nequiando

Fuentes: `work-progress/user-story.md`, `ux-ux-ideas.md`, `technical-arquitecture.md` y `to-do-list.md`. Si este skill y esos documentos difieren, este skill recoge las decisiones más recientes del usuario; si encuentras un caso que ninguno cubre, **pregunta** y luego anótalo en "Cosas que se asumen" de `to-do-list.md`.

Dónde va el código → `arquitectura`. Cómo se ve → `sistema-diseno`. Textos exactos → `voz-de-marca`.

## Modelo

- **Tarea:** `id`, `title`, `date` (`YYYY-MM-DD`, local), `category` (nombre o `null`), `completed`, `createdAt`.
- **Categoría:** solo un **nombre único**, que es su clave. No tiene id, color ni icono. Se guarda como lista de strings.
- Una tarea tiene **cero o una** categoría.
- **Última categoría usada:** un string persistido aparte.

## Historias y criterios de aceptación

### HU1 · Crear una tarea con solo el nombre
- El único campo obligatorio es el nombre; se ignoran los espacios al inicio y al final, y si queda vacío no se puede guardar (botón deshabilitado).
- La fecha por defecto es **hoy**.
- Se guarda con el botón o con Enter en el teclado.

### HU2 · Elegir otra fecha
- El campo de fecha abre un calendario; por defecto muestra "Hoy".
- Se puede elegir cualquier fecha, incluso una pasada (quedará en "Antiguas").

### HU3 · Escribir una categoría y crearla si no existe
- El campo sugiere las categorías existentes mientras se escribe.
- La comparación **no distingue mayúsculas ni tildes**: si existe "Café" y se escribe "cafe", se usa "Café" y no se crea otra.
- Si no existe, se crea al guardar la tarea, con el texto tal como lo escribió el usuario (sin espacios sobrantes).
- La categoría es opcional.

### HU4 · Filtrar por categoría
- Chips arriba de la lista: "Todas" + cada categoría en orden alfabético. Se elige una a la vez.

### HU5 · Recordar la última categoría usada
- Al guardar una tarea con categoría, esa categoría pasa a ser la "última usada" y se persiste.
- El formulario de nueva tarea arranca con la última categoría ya escrita. Si se guarda sin categoría, la última usada queda vacía.
- Si la última categoría se renombra o se elimina, se actualiza o se limpia.

### HU6 · Pantalla con filtros y lista agrupada por día
- Tres filtros que se combinan (Y lógico):
  - **Texto:** busca en el título, sin distinguir mayúsculas ni tildes; filtra mientras se escribe.
  - **Categoría:** HU4.
  - **Día:** el calendario del buscador elige un día exacto; se puede quitar con "Todos los días".
- Grupos en este orden, omitiendo los que queden vacíos:
  1. **Antiguas:** toda fecha anterior a hoy (no hay grupo "Ayer").
  2. **Hoy**
  3. **Mañana**
  4. Cada fecha posterior, en orden ascendente, con la etiqueta **DD/MM/AAAA**.
- Dentro de cada grupo, por orden de creación. Las completadas se quedan en su sitio, tachadas.
- "Hoy" se calcula al abrir la pantalla y al volver a ella (`ionViewWillEnter`), por si cambió el día.

## Reglas de las operaciones

| Operación | Regla |
|---|---|
| Completar | El checkbox alterna `completed`; se puede desmarcar. Al completar (no al desmarcar) suena `awo.mp3` y sale el toast de celebración. |
| Eliminar tarea | Deslizar de derecha a izquierda. Sin confirmación; muestra un toast. |
| Renombrar categoría | Mantener presionado → modal. El nombre nuevo no puede estar vacío ni existir ya (misma comparación que HU3, excluyendo la propia categoría). Cambiar solo mayúsculas o tildes de la misma categoría sí se permite. Actualiza todas sus tareas y la última usada. |
| Eliminar categoría sin tareas | Deslizar de derecha a izquierda → confirmación simple. |
| Eliminar categoría con tareas | Deslizar de derecha a izquierda → modal con dos opciones: **reasignar** sus tareas a otra categoría existente o a "Sin categoría", o **eliminarlas** también. |
| Después de eliminar | Si era el filtro activo, el filtro vuelve a "Todas"; si era la última usada, se limpia. |
| Categorías huérfanas | Una categoría sigue existiendo aunque se queden sin tareas; solo desaparece si el usuario la elimina. |

Las operaciones que tocan tareas y categorías a la vez (renombrar y eliminar) las ejecuta `TaskStore` (ver `arquitectura`).

## Pantallas

### Shell
Barra inferior con dos tabs, **Tareas** y **Categorías**, y el botón de acción (+) a la derecha, que abre **Nueva tarea**. Es visible en las dos tabs.

### Tareas (`/tareas`)
- Componentes: `TaskFiltersComponent` (buscador, calendario y chips), `TaskListComponent` (grupos y vacíos) y `TaskItemComponent`.
- Mientras carga: spinner.
- Vacíos, con los textos de `voz-de-marca`:
  - No existe ninguna tarea → "Debes agregar una tarea para comenzar".
  - Existen tareas pero ningún filtro coincide → "No se ha encontrado ninguna tarea".

### Nueva tarea (`/tareas/nueva`)
Pantalla completa como "Envía plata": flecha atrás, título y campos.
1. Nombre (con foco automático al entrar).
2. Fecha, por defecto hoy.
3. Categoría con sugerencias (`AppInputAutocomplete`), con la última usada precargada.
4. Toggle **"Crear otra después de esta"**, apagado por defecto.
5. Botón **Guardar** abajo, deshabilitado sin nombre. Enter en el nombre también guarda.

Al guardar:
- **Toggle apagado:** toast y vuelta a la lista.
- **Toggle encendido:** toast; se limpia solo el nombre, se mantienen fecha, categoría y toggle, y el foco vuelve al nombre.

Volver atrás sin guardar descarta el formulario sin preguntar.

### Categorías (`/categorias`)
- Componentes: `CategoryListComponent`, `CategoryDeleteModalComponent` (confirmación y reasignación) y `CategoryRenameModalComponent`.
- Cada fila muestra el nombre y cuántas tareas tiene.
- Las categorías se crean al guardar una tarea; esta pantalla no tiene botón de crear.

## Pendientes (`work-progress/to-do-list.md`)

Al terminar una funcionalidad, marca su casilla. El mapeo es:

| Casilla | Historias y reglas |
|---|---|
| Tareas: agregar | HU1, HU2, pantalla Nueva tarea |
| Tareas: completar / eliminar | Reglas Completar y Eliminar tarea |
| Categorías: crear | HU3 |
| Categorías: editar / eliminar | Reglas de renombrar y eliminar categoría |
| Asignar categoría a la tarea | HU3, HU5 |
| Filtrar por categoría | HU4, HU6 |

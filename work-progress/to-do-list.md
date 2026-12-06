# Listas de cosas que se deben realizar.
1. Tareas:
  - [x] Agregar.
  - [x] Marcar como completadas.
  - [x] Eliminar.
2. Categorías:
  - [x] Crear.
  - [x] Editar.
  - [x] Eliminar.
3. Filtros y relaciones:
  - [x] Asignar categoría a la tarea.
  - [x] Filtrar tareas por categoría.

## Cosas que se asumen
1. Asumo que una tarea puede tener una sola categoría, y que el proposito de la categoría es separar cada una de las tareas según un objetivo sistemático.
2. Asumo que una categoría solo tiene la función de ordenar, por ende solo contara con un nombre único.
3. Asumo que al eliminar una categoría con tareas la opción preseleccionada es "Pasarlas a otra categoría" con destino "Sin categoría", porque es la que no borra nada.
4. Asumo que la pista "Mantén presionada una categoría para cambiarle el nombre" se muestra siempre que haya categorías (no solo la primera vez).
5. Asumo que solo se ve un toast a la vez: uno nuevo reemplaza al anterior.
6. Asumo que el filtro de texto espera 250 ms después de la última tecla antes de filtrar (rendimiento, punto 2.4).

## Pendiente para próximas versiones
1. Virtual scroll de la lista (`@angular/cdk/scrolling`) y estado normalizado con índices (rendimiento, secciones 2 y 3).
2. Mensajes de error al guardar o cargar ("Uy, no pudimos guardar…"): hoy las escrituras no reportan fallos.
3. Renombrar una categoría sin gesto (accesibilidad con teclado o lector de pantalla).


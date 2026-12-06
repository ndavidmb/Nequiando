---
name: voz-de-marca
description: Voz y tono de Nequi para todos los textos visibles de Nequiando (títulos, labels, placeholders, botones, mensajes vacíos, toasts, confirmaciones, errores y aria-labels). Úsala SIEMPRE que escribas o cambies un texto que verá el usuario, al crear un page, modal o componente con texto, o cuando se pregunte cómo decir algo en la app.
---

# Voz de marca

Nequiando habla como Nequi: **cercano, coloquial colombiano, optimista y claro.** Es un parcero que te ayuda, no un banco ni un manual. Ejemplos reales de la marca (en `work-progress/brand-identity.md` y en las capturas):

- "¡Yujuuu! ¡Sigues avanzando…!" · "Gracias totales por traer tu magia" · "Pa' que tengas todo el contexto… Píllalo"
- Títulos en imperativo y cortos: "Envía plata", "Busca", "Movimientos"
- Labels en forma de pregunta: "¿Cuánto vas a enviar?", "¿Qué empresa necesitas?", "¿De dónde saldrá la plata?"
- Ayuda que explica el porqué: "Revisa bien el número para enviarle a la persona correcta"
- Estados vacíos que dicen qué va a pasar: "Aquí van a aparecer los contactos que guardes como favoritos."

## Reglas

1. **Tutea siempre.** "Crea tu tarea", nunca "Cree su tarea".
2. **Frases cortas y verbos de acción.** Un botón dice lo que hace: "Guardar", "Eliminar", "Cambiar nombre". Nada de "Aceptar" u "OK" si hay un verbo mejor.
3. **Preguntas para pedir datos.** "¿Qué tienes pendiente?" en lugar de "Nombre de la tarea".
4. **Coloquial con medida.** Una expresión colombiana por pantalla como máximo ("¡Listo!", "¡Eso!", "pa'", "plata"). La claridad gana siempre.
5. **Celebra los logros**, no las acciones triviales. Completar o crear una tarea merece un "¡Eso!"; abrir un modal no.
6. **Emojis:** solo en celebraciones y máximo uno; 💜 es el de la marca. Nunca en botones, labels ni errores.
7. **No culpes al usuario.** "Ese nombre ya existe, prueba con otro" en lugar de "Error: nombre duplicado".
8. **Sin tecnicismos ni mayúsculas sostenidas.** Nada de "registro", "ítem", "inválido" ni "ERROR".
9. **Lenguaje neutro sin @ ni x.** Prefiere "te acompañamos" a "estamos atent@s".
10. **Acciones destructivas:** di qué se pierde y ofrece la salida. El botón de cancelar es amable: "Mejor no".
11. **Accesibilidad:** cada botón de solo icono lleva un `aria-label` con verbo ("Crear tarea", "Filtrar por día", "Volver").

## Catálogo de textos

Úsalo tal cual; si necesitas un texto nuevo, escríbelo con las reglas de arriba y agrégalo aquí.

### Navegación
| Dónde | Texto |
|---|---|
| Tab 1 | Tareas |
| Tab 2 | Categorías |
| Botón de acción (aria-label) | Crear tarea |
| Flecha atrás (aria-label) | Volver |

### Lista de tareas
| Dónde | Texto |
|---|---|
| Título | Tus tareas |
| Buscador | Busca |
| Botón de calendario (aria-label) | Filtrar por día |
| Chip sin filtro de categoría | Todas |
| Grupo de chips (aria-label) | Filtrar por categoría |
| Quitar el filtro de día | Todos los días |
| Separadores | Antiguas · Hoy · Mañana · DD/MM/AAAA |
| Checkbox (aria-label) | Completar «{tarea}» / Marcar «{tarea}» como pendiente |
| Opción al deslizar | Eliminar |
| Toast al eliminar | Tarea eliminada |
| Toast al completar | ¡Eso! Una menos 💜 |
| Cargando (aria-label) | Cargando tus tareas |

### Estados vacíos (fijados en `work-progress/ux-ux-ideas.md`, punto 6)
| Caso | Texto |
|---|---|
| No hay ninguna tarea | Debes agregar una tarea para comenzar |
| Hay tareas pero el filtro no coincide | No se ha encontrado ninguna tarea |

Estos dos textos los definió el usuario. Si crees que conviene acercarlos a la voz (por ejemplo "Aquí van a aparecer tus tareas. Crea la primera con el botón +"), propónlo antes de cambiarlos.

### Nueva tarea
| Dónde | Texto |
|---|---|
| Título | Crea una tarea |
| Campo de nombre | ¿Qué tienes pendiente? |
| Campo de fecha | ¿Para cuándo? (muestra "Hoy" por defecto) |
| Campo de categoría | Categoría (opcional) |
| Ayuda de categoría | Escribe una nueva o elige una que ya tengas |
| Opción para crear categoría | Crear «{texto}» |
| Fila del toggle | Crear otra después de esta |
| Botón | Guardar |
| Toast al guardar | ¡Listo! Tu tarea quedó guardada |

### Categorías
| Dónde | Texto |
|---|---|
| Título | Categorías |
| Subtítulo de cada categoría | {n} tarea / {n} tareas / Sin tareas |
| Vacío | Aquí van a aparecer tus categorías. Las creas al guardar una tarea. |
| Pista bajo el título (una sola vez) | Mantén presionada una categoría para cambiarle el nombre |
| Cargando (aria-label) | Cargando tus categorías |

### Modales de categoría
| Dónde | Texto |
|---|---|
| Renombrar: título | Cambia el nombre |
| Renombrar: campo | ¿Cómo se va a llamar? |
| Renombrar: error de duplicado | Ese nombre ya existe, prueba con otro |
| Renombrar: botones | Guardar · Mejor no |
| Eliminar sin tareas: título | ¿Eliminar «{categoría}»? |
| Eliminar sin tareas: botones | Eliminar · Mejor no |
| Eliminar con tareas: título | «{categoría}» tiene {n} tareas |
| Eliminar con tareas: cuerpo | ¿Qué hacemos con ellas? |
| Opción 1 | Pasarlas a otra categoría |
| Opción 2 | Eliminarlas también |
| Selector de destino | ¿A qué categoría las pasamos? (incluye "Sin categoría") |
| Confirmar | Eliminar categoría |
| Toast | Categoría eliminada |

### Mantenimiento
| Dónde | Texto |
|---|---|
| Título | Estamos haciendo mejoras |
| Mensaje | Nequiando vuelve en un ratico. Tus tareas siguen guardadas en tu celular. |

### Errores genéricos
| Caso | Texto |
|---|---|
| No se pudo guardar | Uy, no pudimos guardar. Inténtalo otra vez. |
| No se pudo cargar | Uy, no pudimos cargar tus tareas. Cierra y abre la app pa' intentarlo de nuevo. |

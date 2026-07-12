# Inventario de cuestionarios y presentaciones

Fecha de revisión: 13 de julio de 2026.

Alcance: recursos HTML de cuestionarios y presentaciones, incluidos cuestionarios embebidos, duplicados, plantillas y recursos excluidos. La clasificación combina `_data/modulos.yml`, `_config.yml`, `DECISIONES_PENDIENTES.md`, historial Git, inspección de código y pruebas de navegador.

## Recursos públicos revisados

| Recurso | Tipo | Clasificación final | Resultado |
|---|---|---|---|
| `curso/modulo-01/presentacion.html` | Presentación de 16 diapositivas y quiz de 6 preguntas | Estabilizado | Navegación declarativa, foco gestionado, progreso ARIA, resultados textuales, resumen y reinicio. |
| `curso/modulo-02/presentacion.html` | Presentación, parte 1 de 2 | Estabilizado | Controles semánticos, navegación entre partes, foco, progreso y menú accesible. |
| `curso/modulo-02/presentacion-2.html` | Presentación, parte 2 de 2, y quiz de 6 preguntas | Estabilizado | Navegación entre partes, preguntas agrupadas, feedback, resumen y reinicio. |
| `curso/modulo-03/presentacion.html` | Presentación de 12 diapositivas y quiz de 5 preguntas | Estabilizado | Piloto previo conservado; se añadieron resumen y reinicio al quiz. |
| `curso/modulo-04/presentacion.html` | Presentación de 11 diapositivas, conversor binario y quiz de 6 preguntas | Estabilizado | JavaScript externo y defensivo, bits como botones con estado, menú/foco accesible, quiz textual y reflow móvil. |
| `curso/modulo-04/quizz.html` | Cuestionario independiente de 3 preguntas | Estabilizado | Feedback por pregunta, resumen de aciertos, reinicio y restauración de foco. |
| `curso/modulo-05/presentacion.html` | Presentación documental de 9 secciones | Estabilizado | Índice móvil con estado ARIA, Escape, foco en destino, movimiento reducido y tablas desplazables. |
| `curso/modulo-07/presentacion.html` | Presentación, parte 1 de 2 | Estabilizado | Índice y navegación inferior semánticos; límites y transición entre partes centralizados. |
| `curso/modulo-07/presentacion-2.html` | Presentación, parte 2 de 2 | Estabilizado | Navegación inferior consistente, retorno a parte 1 y correcciones de reflow para SVG y títulos. |

## Recursos no públicos o bloqueados

| Recurso | Tipo | Clasificación final | Motivo y acción |
|---|---|---|---|
| `curso/modulo-06/presentacion.html` | Presentación externa | Bloqueado por decisión curricular | Contenido y título corresponden al módulo 01, no a baterías. Sigue excluida y sin cambios funcionales. |
| `curso/modulo-01/presentacion1.html` | Presentación antigua | Duplicado | La comparación de los 15 títulos temáticos frente a la activa no encontró diferencias; ambas tienen 16 pantallas contando portada. Se conserva excluida; no se borra sin decisión expresa. |
| `curso/modulo-02/presentacion1.html` | Presentación antigua | Duplicado | Los 42 títulos temáticos coinciden con los redistribuidos entre las dos partes activas; la parte 2 añade una portada de continuación. Sin contenido temático exclusivo detectado. Se conserva excluida hasta autorizar su retirada. |
| `_layouts/presentacion.html` | Layout no utilizado | Heredado | Ninguna presentación pública lo usa. Conservado fuera de esta migración incremental. |
| `templates/presentacion.html` | Plantilla con marcadores | Borrador | Excluida del build; no es contenido docente final. |
| `templates/quizz.html` | Plantilla incompleta | Borrador | Contiene únicamente `e`; excluida del build. |
| `prompts/quizz.md` | Prompt vacío | Borrador | No se publica ni se interpreta como cuestionario. |

`prompts/presentacion.md` es documentación de generación, no una presentación del curso. `_data/presentaciones_menu.yml`, `_includes/presentacion-*.html`, `assets/css/presentacion.css` y los scripts de presentación son infraestructura compartida, no recursos docentes independientes.

## Evidencia de validación

- Contratos de fuente para 12 páginas y navegación compartida.
- JavaScript externo e inline comprobado sintácticamente.
- Pruebas automatizadas de navegador con Playwright sobre Edge para 9 recursos a 360, 768 y 1440 píxeles, sin errores de consola ni desbordamiento horizontal.
- Menús comprobados con Tab, Shift+Tab y Escape; navegación de diapositivas comprobada con flechas y controles nativos.
- Cuestionarios M01, M02 parte 2, M03, presentación M04 y cuestionario M04 comprobados para respuesta correcta/incorrecta, resumen, reinicio y foco.
- Conversor binario M04 comprobado con Espacio, `aria-pressed` y resultado anunciado.
- Límites anterior/siguiente y saltos entre las dos partes del módulo 07 comprobados en navegador.

El módulo 06, el material duplicado del módulo 02 y los simuladores React heredados permanecieron fuera del alcance funcional y sin publicación.

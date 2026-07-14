# Registro de cambios

Los cambios relevantes del proyecto se documentan aquí. El historial detallado se conserva en Git.

## Sin publicar

### Añadido

- Catálogo canónico de módulos en `_data/modulos.yml`.
- Configuración base de GitHub Pages y página 404.
- Inventario y validaciones reproducibles en JavaScript nativo.
- Flujo de GitHub Actions para validar HTML, YAML y JavaScript sin dependencias del proyecto.
- Build de validación con el entorno oficial de GitHub Pages, sin despliegue ni Ruby en el repositorio.
- Artefacto temporal de `_site` para revisión visual antes de migrar más módulos.
- Layout piloto para páginas de módulo.
- Registro de decisiones curriculares y técnicas pendientes.
- Instrucciones maestras de Codex versionadas en `AGENTS.md`.
- Inventario clasificado de cuestionarios, presentaciones, duplicados, borradores y bloqueos curriculares.
- Contratos de accesibilidad ampliados de 5 a 12 páginas para relaciones pregunta-feedback, respuesta única, resumen, reinicio, navegación entre partes, conversor binario y reflow de diagramas.
- Página pública `/diagnostico-conversacional/` con explicación del simulador formativo, modos, niveles, cursos y advertencia educativa, con acceso desde la portada y el índice del curso.
- Configuración centralizada del GPT externo de diagnóstico en `_data/herramientas.yml`, con botón externo accesible (`target="_blank"`, `rel="noopener noreferrer"`) y estado desactivado nativo cuando no hay URL configurada.
- Simulador eléctrico del vehículo (alumbrado y cierre centralizado) publicado en `/simuladores/alumbrado/`, enlazado desde la portada; excepción autorizada al stack JavaScript nativo (ver `DECISIONES_PENDIENTES.md`).

### Corregido

- Rutas rotas y recursos anunciados que no existen.
- Navegación anterior y siguiente hacia módulos disponibles.
- Títulos, números de módulo y contenido copiado incorrectamente.
- Estructura HTML rota en la presentación del módulo 02.
- Metadatos anunciados del módulo 01.
- Menús principales y quiz del módulo 04 para uso por teclado y tecnologías de apoyo.
- Favicon compartido en todas las rutas publicadas para evitar errores de consola.
- Presentación piloto del módulo 03 con controles semánticos, foco gestionado, progreso ARIA y resultados de quiz textuales.
- Presentaciones públicas de los módulos 01, 02, 04, 05 y 07 con navegación por teclado, foco visible, estados ARIA y reflow móvil.
- Cuestionarios independientes y embebidos con controles nativos, resultados textuales, resumen de aciertos y reinicio accesible.
- Conversor binario del módulo 04 con botones de teclado, estado `aria-pressed` y resultado anunciado.
- Navegación inferior del módulo 07 centralizada para mantener estados anterior/siguiente con ratón, teclado, hash y cambio de parte.
- Desbordamientos móviles de diagramas, títulos y contenido en las presentaciones revisadas.

### Seguridad de publicación

- Borradores, plantillas, duplicados y simuladores no validados quedan excluidos del sitio.
- El simulador de alumbrado se publica como excepción autorizada de legado (React embebido y autocontenido, sin llamadas externas); su copia original (`simulador-alumbrado-3.original.html`) permanece archivada en `legacy/simuladores-alumbrado/`, excluida íntegramente del build.

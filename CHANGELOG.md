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

### Corregido

- Rutas rotas y recursos anunciados que no existen.
- Navegación anterior y siguiente hacia módulos disponibles.
- Títulos, números de módulo y contenido copiado incorrectamente.
- Estructura HTML rota en la presentación del módulo 02.
- Metadatos anunciados del módulo 01.
- Menús principales y quiz del módulo 04 para uso por teclado y tecnologías de apoyo.
- Favicon compartido en todas las rutas publicadas para evitar errores de consola.
- Presentación piloto del módulo 03 con controles semánticos, foco gestionado, progreso ARIA y resultados de quiz textuales.

### Seguridad de publicación

- Borradores, plantillas, duplicados y simuladores no validados quedan excluidos del sitio.
- Los simuladores React heredados se conservan sin publicar hasta decidir su conversión a JavaScript nativo.
- Las dos versiones del simulador de alumbrado se archivan en `legacy/simuladores-alumbrado/`, excluida íntegramente del build.

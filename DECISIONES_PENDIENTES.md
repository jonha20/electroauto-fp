# Decisiones pendientes

## Secuencia curricular desde el módulo 06

Estado conservador aplicado: solo figuran en el catálogo público los ocho módulos con carpeta real. Los módulos 06 y 08 se mantienen no disponibles.

Fuentes actuales incompatibles:

- filesystem: 06 Baterías, 07 Sistema de arranque, 08 Esquemas eléctricos;
- páginas de inicio: 06 Sistema de arranque, 07 Sistema de carga, 08 Esquemas eléctricos, 09 Iluminación, 10 Auxiliares;
- YAML anterior: 06 Batería, 07 Sistema de arranque, 08 Sistema de carga, 09 Esquemas eléctricos, 10 Iluminación, 11 Auxiliares.

Decisión requerida: confirmar número total de módulos y posición definitiva de Sistema de carga, Esquemas eléctricos, Iluminación y Sistemas auxiliares.

## Presentación del módulo 06

`curso/modulo-06/presentacion.html` contiene un Google Slides externo rotulado como Tema/Módulo 01 sobre magnitudes y diagnosis. No se publica como recurso del módulo 06.

Decisión requerida: aportar o validar una presentación propia de baterías.

## Material extra del módulo 02

`curso/modulo-02/material-extra.html` existe, pero su contenido corresponde al módulo 01. Se excluye de publicación y no se anuncia.

Decisión requerida: sustituirlo por material propio de Generación de electricidad o retirarlo tras validar que no contiene contenido exclusivo.

## Simulador de alumbrado

`legacy/simuladores-alumbrado/simulador-alumbrado-3.html` y `legacy/simuladores-alumbrado/simulador-alumbrado-3.original.html` son dos versiones del mismo simulador autónomo. Ambas incluyen React y ReactDOM embebidos; la versión compacta añade mejoras accesibles y reduce tamaño.

Estado conservador previo: archivos versionados en la carpeta `legacy/simuladores-alumbrado/`, excluida íntegramente del build de Jekyll y sin enlaces públicos, en espera de autorización.

**Resuelto**: el propietario autorizó expresamente el uso como legado. La versión compacta y accesible (`simulador-alumbrado-3.html`) se publicó tal cual, sin modificar su contenido interno, en `simuladores/alumbrado/index.html` (ruta pública `/simuladores/alumbrado/`), enlazada desde la portada. `legacy/simuladores-alumbrado/` se conserva intacta como archivo histórico (incluida `simulador-alumbrado-3.original.html`, que no se publica). Excepción documentada al stack JavaScript nativo: este recurso concreto incluye React/ReactDOM embebidos de forma autocontenida (sin llamadas a CDN externas), autorizada específicamente para este simulador ya construido; no aplica al resto del proyecto.

Excepción de accesibilidad estática: al ser una SPA de React montada en `<div id="root">`, el HTML fuente no contiene `<main>` ni `<h1>` (se generan en tiempo de ejecución en el navegador); el bundle sí incluye 31 atributos `aria-*` en su lógica. Por esta razón no se incorporó a la lista estática de `scripts/validate-accessibility.mjs` (que analiza HTML fuente, no DOM renderizado) — habría sido un falso negativo permanente. Queda pendiente una verificación manual de accesibilidad en navegador (lector de pantalla, teclado) como recurso legado, no como página estabilizada.

## Duplicados y borradores

- `curso/modulo-01/presentacion1.html`: versión antigua de 16 diapositivas; sin contenido temático exclusivo detectado.
- `curso/modulo-02/presentacion1.html`: versión antigua de 43 pantallas; las dos partes activas contienen 22 + 22 pantallas.
- `templates/quizz.html`: incompleto, contiene solo `e`.
- `prompts/index.md` y `prompts/quizz.md`: vacíos.
- `templates/modulo.html` y `templates/presentacion.html`: plantillas con marcadores, no páginas finales.
- `_layouts/presentacion.html`: layout Jekyll completo (333 líneas) con JavaScript inline heredado (`onclick`, sin ARIA ni gestión de foco). Ninguna página del repositorio declara `layout: presentacion` en su front matter; no participa en el build activo. Su único include propio, `_includes/sidebar-slides.html`, queda huérfano por la misma razón (nadie más lo usa). Sustituido de facto por el patrón vigente (`presentacion-nav.html` + `presentacion-bg.html` + `assets/js/presentacion.js`) usado en M01, M02, M03 y M07.

Estado conservador vigente: duplicados y borradores se conservan excluidos del sitio hasta una decisión expresa y una verificación de que no contienen contenido exclusivo.

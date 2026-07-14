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

Estado conservador: archivos versionados en la carpeta `legacy/simuladores-alumbrado/`, excluida íntegramente del build de Jekyll y sin enlaces públicos. Su contenido interno no se modifica en esta fase. Publicarlos incumpliría el stack JavaScript nativo mientras no se apruebe una excepción o conversión.

Decisión requerida: autorizar uso como legado, solicitar conversión a JavaScript nativo o mantenerlos archivados.

## Duplicados y borradores

- `curso/modulo-01/presentacion1.html`: versión antigua de 16 diapositivas; sin contenido temático exclusivo detectado.
- `curso/modulo-02/presentacion1.html`: versión antigua de 43 pantallas; las dos partes activas contienen 22 + 22 pantallas.
- `templates/quizz.html`: incompleto, contiene solo `e`.
- `prompts/index.md` y `prompts/quizz.md`: vacíos.
- `templates/modulo.html` y `templates/presentacion.html`: plantillas con marcadores, no páginas finales.
- `_layouts/presentacion.html`: layout Jekyll completo (333 líneas) con JavaScript inline heredado (`onclick`, sin ARIA ni gestión de foco). Ninguna página del repositorio declara `layout: presentacion` en su front matter; no participa en el build activo. Su único include propio, `_includes/sidebar-slides.html`, queda huérfano por la misma razón (nadie más lo usa). Sustituido de facto por el patrón vigente (`presentacion-nav.html` + `presentacion-bg.html` + `assets/js/presentacion.js`) usado en M01, M02, M03 y M07.

Estado conservador vigente: duplicados y borradores se conservan excluidos del sitio hasta una decisión expresa y una verificación de que no contienen contenido exclusivo.

## URL del GPT de diagnóstico conversacional

`_data/herramientas.yml` define la entrada `diagnostico_conversacional` con `url: ""` y `disponible: false` porque la URL pública del GPT no estaba documentada en ningún archivo del repositorio en el momento de crear la página `/diagnostico-conversacional/`.

Estado conservador aplicado: el botón externo se publica desactivado (`<button disabled>` nativo, sin `#` ni enlace roto) hasta que se configure una URL real.

Decisión requerida: obtener la URL pública `https://` del GPT publicado, añadirla a `_data/herramientas.yml` y cambiar `disponible` a `true` siguiendo las instrucciones del `README.md`.

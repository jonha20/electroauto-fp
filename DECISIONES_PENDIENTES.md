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

`simulador-alumbrado-3.html` y `simulador-alumbrado-3.original.html` son dos versiones del mismo simulador autónomo. Ambas incluyen React y ReactDOM embebidos; la versión compacta añade mejoras accesibles y reduce tamaño.

Estado conservador: archivos preservados, excluidos de publicación y sin enlace público. Publicarlos incumpliría el stack JavaScript nativo mientras no se apruebe una excepción o conversión.

Decisión requerida: autorizar uso como legado, solicitar conversión a JavaScript nativo o mantenerlos archivados.

## Duplicados y borradores

- `curso/modulo-01/presentacion1.html`: versión antigua de 16 diapositivas; sin contenido temático exclusivo detectado.
- `curso/modulo-02/presentacion1.html`: versión antigua de 43 pantallas; las dos partes activas contienen 22 + 22 pantallas.
- `templates/quizz.html`: incompleto, contiene solo `e`.
- `prompts/index.md` y `prompts/quizz.md`: vacíos.
- `templates/modulo.html` y `templates/presentacion.html`: plantillas con marcadores, no páginas finales.

Estado conservador: no se borra ningún archivo en fases 0–3. Todos los borradores se excluyen del sitio generado.

## Activación de GitHub Pages

La API de GitHub confirma que Pages todavía no está habilitado en `jonha20/electroauto-fp`. El workflow puede construir y validar `_site` con `actions/jekyll-build-pages` sin desplegar ni modificar esa configuración externa.

Estado conservador: la validación CI no intenta habilitar Pages y conserva permisos de solo lectura.

Decisión requerida: habilitar GitHub Pages con origen GitHub Actions cuando se autorice la fase de despliegue final.

# ElectroAuto FP

Plataforma web educativa de electricidad y electrónica del automóvil para alumnado de Formación Profesional. Reúne módulos formativos, presentaciones HTML, materiales complementarios, cuestionarios y simuladores ejecutados en el navegador.

El proyecto se mantiene como sitio estático compatible con GitHub Pages. El runtime público usa HTML5, CSS3 y JavaScript nativo; Jekyll/Liquid reutiliza layouts, includes y datos YAML durante la publicación.

## Estado del proyecto

La base está en estabilización. `_data/modulos.yml` es la fuente canónica para decidir qué módulos y recursos se publican. Los recursos incompletos, duplicados o con contradicciones curriculares permanecen ocultos y se explican en `DECISIONES_PENDIENTES.md`.

No se usan React, Vue, Angular, Vite, Tailwind, Bootstrap, API, base de datos ni CMS en el sitio. Excepción documentada: el simulador de alumbrado (`/simuladores/alumbrado/`) es un recurso legado ya construido con React embebido y autocontenido (sin llamadas externas), publicado por autorización expresa — ver `DECISIONES_PENDIENTES.md`. Su versión original sin comprimir permanece archivada y excluida en `legacy/simuladores-alumbrado/`.

Las páginas públicas cargan las tipografías Rajdhani, Inter y JetBrains Mono desde Google Fonts. Esto realiza una petición a un servicio externo; el proyecto no incorpora analítica, cookies ni almacenamiento de seguimiento.

## Estructura

```text
_data/       metadatos canónicos de módulos y presentaciones
_includes/   navegación, footer, sidebars y componentes Liquid
_layouts/    estructuras Jekyll reutilizables
assets/      CSS y JavaScript compartidos
curso/       páginas y recursos de los módulos
docs/        documentación operativa
legacy/      recursos heredados preservados y excluidos de publicación
scripts/     inventario y validaciones en JavaScript nativo
templates/   borradores excluidos de publicación
```

## Trabajo local

Se recomienda Codex App para la asistencia, VS Code para revisión manual y Git para el historial. No hace falta ejecutar `npm install`: las validaciones solo requieren una versión actual de Node.js y usan módulos estándar.

Las páginas HTML autónomas (sin `layout:` en el front matter) pueden abrirse directamente en el navegador.

> ⚠️ **No uses Live Server, `http-server`, `python -m http.server`, ni ningún servidor estático, ni abras el archivo directamente desde disco, para páginas con front matter o Liquid** (`_layouts/`, `_includes/`, `{% %}`/`{{ }}`, cualquier archivo con `---` al inicio como `curso/modulo-*/index.html`). Ninguno de estos métodos ejecuta Jekyll: el front matter y las etiquetas Liquid se sirven tal cual, sin layout, sin navegación y sin CSS. Ese síntoma (front matter visible, página en blanco sin estilos) es señal de que estás previsualizando la fuente, no el sitio generado — no indica un fallo del proyecto.
>
> Para probar estas páginas de verdad:
> 1. Genera `_site` con el procedimiento oficial (build aislado de GitHub Pages, ver «Validaciones» más abajo) y sirve esa carpeta, o
> 2. Revisa la versión publicada en [jonha20.github.io/electroauto-fp](https://jonha20.github.io/electroauto-fp/), o
> 3. Revisa el artefacto `_site` subido por el workflow «Validación» en la pestaña Actions de GitHub del commit correspondiente.

Por decisión del propietario no se instala Ruby, Bundler ni Jekyll localmente. El repositorio no contiene `Gemfile` ni código Ruby. El build de CI usa la acción oficial y aislada de GitHub Pages, sin convertir Ruby en parte del stack del proyecto.

## Validaciones

Ejecutar desde la raíz:

```powershell
node scripts/inventory.mjs
node scripts/validate-source.mjs
node scripts/validate-accessibility.mjs
node scripts/check-javascript.mjs
git diff --check
```

Cuando exista un `_site` generado por un flujo autorizado de GitHub Pages:

```powershell
node scripts/validate-build.mjs _site
```

`validate-source.mjs` comprueba recursos declarados, rutas internas, títulos, módulos físicos, exclusiones y coherencia entre YAML y filesystem. `validate-accessibility.mjs` protege las páginas estabilizadas contra regresiones estructurales. `check-javascript.mjs` valida scripts externos e inline y prueba el JavaScript compartido con un DOM parcial.

GitHub Actions ejecuta las validaciones de fuente, construye `_site` con el entorno oficial de GitHub Pages y valida enlaces, `baseurl`, exclusiones y Liquid procesado. No despliega el resultado ni requiere dependencias permanentes en el repositorio.

## Añadir o modificar un módulo

1. Definir primero el módulo en `_data/modulos.yml`.
2. Usar un `slug` y una carpeta `curso/modulo-NN` coherentes.
3. Declarar como `true` únicamente los recursos que existen y funcionan.
4. Usar `plantilla: modulo` cuando la página se haya migrado al layout compartido; mantener `legacy` durante la transición.
5. Usar `relative_url` en layouts e includes para respetar la base URL de GitHub Pages.
6. Ejecutar todas las validaciones antes del commit.

No se deben inventar nombres, orden curricular ni disponibilidad. Las contradicciones se documentan en `DECISIONES_PENDIENTES.md` y el recurso se mantiene oculto.

## Presentaciones, materiales y simuladores

- Una presentación debe declarar su tipo, rutas, partes y número de diapositivas o secciones en YAML.
- Un material extra o cuestionario solo se anuncia cuando su archivo existe y corresponde al módulo.
- Un simulador debe funcionar con HTML, CSS y JavaScript nativo, tener una ruta pública estable y haber sido validado antes de marcar `simulador: true`.
- Las copias antiguas no se borran hasta demostrar que no contienen contenido exclusivo.
- El simulador de alumbrado se publica en `/simuladores/alumbrado/` como excepción autorizada de legado (React embebido); su original sin comprimir se conserva en `legacy/simuladores-alumbrado/`, fuera del build y sin enlaces públicos.

## Diagnóstico conversacional (GPT externo)

`/diagnostico-conversacional/` es una página pública que explica un simulador formativo de diagnóstico eléctrico y electrónico del automóvil, ejecutado como un GPT externo de ChatGPT. No usa la API de OpenAI, no se incrusta en la web (sin `iframe`) y no añade backend, claves ni almacenamiento de conversaciones: únicamente enlaza a ChatGPT en una pestaña nueva.

La disponibilidad y la URL del GPT se gestionan desde una única fuente: `_data/herramientas.yml`.

Para activar el enlace externo cuando el GPT esté publicado:

1. Edita `_data/herramientas.yml`.
2. Sustituye `url: ""` por la URL pública del GPT (debe empezar por `https://`).
3. Cambia `disponible: false` a `disponible: true`.
4. Ejecuta `node scripts/validate-source.mjs` y confirma que no hay errores de coherencia entre `disponible` y `url`.

Mientras `disponible` sea `false`, la página muestra el botón como "Enlace pendiente de configuración" (un `<button disabled>` nativo, sin enlace roto y sin `#`). No inventes ni publiques una URL de marcador de posición.

## Publicación

El sitio público está disponible en [jonha20.github.io/electroauto-fp](https://jonha20.github.io/electroauto-fp/) bajo la base URL `/electroauto-fp`. La configuración está en `_config.yml`. Antes de desplegar una nueva versión debe completarse `docs/CHECKLIST_PUBLICACION.md`, revisar el resultado generado y obtener autorización expresa para merge y publicación.

## Convenciones Git

- Rama principal: `main`, sin cambios directos.
- Ramas de trabajo: `codex/<objetivo>` o `fix/<objetivo>`.
- Commits pequeños: `chore:`, `fix:`, `refactor:`, `test:`, `docs:` o `ci:`.
- No hacer force push, rebase destructivo ni limpiar archivos no versionados sin autorización.

# ElectroAuto FP — Instrucciones maestras para Codex

**Proyecto:** ElectroAuto FP  
**Fecha de auditoría:** 11 de julio de 2026  
**Alcance auditado:** contenido del archivo `electroauto-fp.zip` facilitado por el propietario del proyecto.

---

## 1. Objetivo del proyecto

ElectroAuto FP es una plataforma web educativa de electricidad y electrónica del automóvil orientada a alumnado de Formación Profesional. Incluye:

- página principal del proyecto;
- catálogo de módulos formativos;
- páginas de introducción de cada módulo;
- presentaciones HTML navegables;
- cuestionarios;
- materiales complementarios;
- simuladores interactivos ejecutados en el navegador.

El objetivo de Codex no es rehacer el proyecto desde cero. Debe **estabilizarlo, unificarlo, corregir errores y prepararlo para crecer**, preservando su identidad visual y el contenido válido existente.

---

## 2. Stack obligatorio

Este es el stack base autorizado y debe respetarse durante todo el trabajo.

| Necesidad | Herramienta | Uso obligatorio |
|---|---|---|
| IA principal | Codex App | Auditar, generar, modificar, probar y revisar código |
| Editor manual | VS Code | Cambios rápidos, inspección y revisión manual |
| Control de versiones | Git | Historial local, ramas, commits pequeños y recuperación |
| Repositorio | GitHub | Código, copias, incidencias y colaboración |
| Publicación | GitHub Pages | Publicación gratuita de la web estática |
| Diseño UI | Figma | Pantallas, componentes, colores y prototipos |
| Presentaciones visuales | Figma Slides | Presentación de simuladores y prototipos |
| Presentaciones formales | PowerPoint | Entregas institucionales en PPTX o PDF |

### Stack técnico de implementación

La web debe continuar como una solución estática compatible con GitHub Pages:

- HTML5 semántico;
- CSS3;
- JavaScript nativo, sin framework;
- Jekyll/Liquid para reutilización de layouts, includes y datos;
- YAML para datos estructurados del curso;
- SVG para diagramas e iconografía cuando resulte adecuado;
- GitHub Actions únicamente para validación, pruebas y despliegue compatible con GitHub Pages.

### Tecnologías no autorizadas por defecto

No migrar el proyecto a React, Vite, Next.js, Vue, Angular, Astro, Tailwind, Bootstrap, una API, una base de datos o un CMS. Tampoco introducir un bundler o una cadena Node permanente salvo que exista una necesidad objetiva, documentada y aprobada.

Se permite usar herramientas locales de desarrollo o validación como dependencias de desarrollo, siempre que:

1. no sean necesarias para que el usuario final abra la web;
2. no alteren la compatibilidad con GitHub Pages;
3. se documenten en el README;
4. no compliquen innecesariamente el proyecto.

Figma, Figma Slides y PowerPoint forman parte del flujo de diseño y entrega, no del runtime de la web.

---

## 3. Diagnóstico ejecutivo

El proyecto tiene una base visual buena y bastante contenido desarrollado, pero en su estado actual debe considerarse una **beta técnica no estabilizada**.

Los principales problemas no son de diseño, sino de coherencia estructural, enlaces, datos, duplicación, control de versiones y ausencia de pruebas. La prioridad debe ser que todo lo publicado sea fiable antes de crear nuevos módulos o rediseñar pantallas.

### Valoración orientativa

| Área | Estado |
|---|---|
| Identidad visual | Buena, aunque fragmentada entre varias versiones |
| Contenido educativo | Amplio, pendiente de revisión técnica especializada |
| Navegación | Inconsistente y con rutas rotas confirmadas |
| Arquitectura | Híbrida y duplicada |
| Mantenibilidad | Baja en el estado actual |
| Accesibilidad | Insuficiente y sin validación |
| SEO técnico | Básico e incompleto |
| Pruebas y control de calidad | Prácticamente inexistentes |
| Preparación para GitHub Pages | Parcial |
| Higiene Git | Crítica antes de continuar |

---

## 4. Hallazgos confirmados de la auditoría

### 4.1. Estado de Git contaminado por finales de línea

El repositorio aparece con **47 archivos versionados modificados**, pero la comparación ignorando espacios al final de línea confirma que esas modificaciones proceden esencialmente de una conversión masiva de LF a CRLF.

También existen dos archivos no versionados:

- `simulador-alumbrado-3.html`
- `simulador-alumbrado-3.original.html`

No existen `.gitattributes` ni `.gitignore` en la raíz.

#### Riesgo

Si Codex empieza a modificar archivos sin corregir esto primero, los commits mezclarán miles de cambios irrelevantes de finales de línea con cambios funcionales reales, dificultando la revisión y la recuperación.

#### Acción obligatoria

Resolver la normalización de finales de línea en un commit separado antes de cualquier refactor funcional. No borrar ni sobrescribir cambios del usuario sin comprobarlos.

---

### 4.2. No hay una única fuente de verdad para los módulos

La información de los módulos está repetida y no coincide entre:

- `_data/modulos.yml`;
- `index.html`;
- `curso/index.html`;
- carpetas y páginas reales de `curso/modulo-*`;
- navegación entre módulos;
- títulos internos de algunas páginas.

Conflictos confirmados:

- `_data/modulos.yml` define 11 módulos, mientras que las páginas principales muestran otra secuencia y otro total.
- El módulo 06 existe con contenido de baterías, pero figura como no disponible en los datos y como “Sistema de arranque” en las páginas principales.
- El módulo 07 existe y contiene “Sistema de arranque”, pero las páginas principales lo presentan como “Sistema de carga”.
- `_data/modulos.yml` denomina al módulo 08 “Sistema de carga”, pero `curso/modulo-08/index.html` contiene “Esquemas eléctricos”.
- El módulo 09 vuelve a aparecer en los datos como “Esquemas eléctricos”, aunque no existe su carpeta.
- Hay módulos con `material_extra: true` sin archivo `material-extra.html`.
- Hay módulos con `diapositivas: 0` que sí tienen presentación.
- Hay módulos marcados como disponibles que no tienen todos los recursos que la interfaz enlaza.

#### Decisión arquitectónica

`_data/modulos.yml` debe convertirse en la fuente de verdad real para:

- número;
- slug;
- nombre;
- descripción;
- disponibilidad;
- número de diapositivas;
- partes de la presentación;
- existencia de material extra;
- existencia de cuestionario;
- existencia de simulador;
- orden de navegación;
- ruta pública.

Ninguna vista debe prometer un recurso que no exista físicamente.

Cuando haya un conflicto curricular que no pueda resolverse de forma objetiva, Codex no debe inventar la respuesta. Debe aplicar la solución temporal más conservadora —ocultar o marcar como incompleto el recurso— y registrarlo en `DECISIONES_PENDIENTES.md`.

---

### 4.3. Enlaces rotos confirmados

Se han detectado, entre otros, estos fallos:

- `index.html` enlaza a `simulador-electrico.html`, archivo que no existe.
- La navegación global enlaza a `simuladores/index.html`, carpeta que no existe.
- Varias páginas de material extra enlazan también a `simuladores/index.html`.
- La configuración de `sidebar-material.html` genera enlaces a `material-extra.html` aunque el archivo no exista en varios módulos.
- El módulo 08 genera un enlace a `presentacion.html`, pero ese archivo no existe.
- `mod-nav-prevnext.html` puede enlazar a módulos no disponibles cuyas carpetas tampoco existen.

#### Acción obligatoria

No solucionar esto creando páginas vacías. Primero determinar qué recursos son reales, enlazarlos correctamente y ocultar los que todavía no existan.

---

### 4.4. Errores de copia y pegado

Se han confirmado errores claros:

- `curso/modulo-02/material-extra.html` está rotulado como módulo 01, usa contenido del módulo 01 y llama al footer con `current="modulo-01"`.
- `curso/modulo-04/quizz.html` tiene el título HTML “Quiz Módulo 05”.
- `curso/modulo-06/presentacion.html` conserva el título “Módulo 01 · Presentación Interactiva”.
- `curso/modulo-08/index.html` contradice el nombre definido para ese módulo en `_data/modulos.yml`.

Codex debe revisar de forma automatizada todos los títulos, breadcrumbs, badges, footers, constantes JavaScript y nombres de módulo para detectar más errores equivalentes.

---

### 4.5. Arquitectura híbrida e inconsistente

Actualmente conviven varios enfoques:

- páginas Jekyll con front matter e includes;
- páginas HTML completas con CSS y JavaScript inline;
- layouts de Jekyll que apenas se utilizan;
- plantillas genéricas con marcadores sin procesar;
- versiones antiguas y nuevas de presentaciones.

Consecuencias:

- el mismo diseño se mantiene en múltiples archivos;
- corregir una navegación obliga a editar muchas páginas;
- existen estilos visuales distintos dentro del mismo producto;
- hay riesgo de publicar archivos de plantilla o versiones antiguas por accidente.

#### Dirección obligatoria

Consolidar progresivamente el proyecto alrededor de:

- `_layouts/` para esqueletos de página;
- `_includes/` para navegación, footer, sidebars y componentes reutilizables;
- `_data/` para contenido estructural y metadatos;
- `assets/css/` para estilos compartidos;
- `assets/js/` para comportamiento compartido;
- páginas de contenido lo más pequeñas posible.

No hacer una reescritura total de una sola vez. Migrar por fases y comprobar cada módulo antes de continuar con el siguiente.

---

### 4.6. Archivos duplicados, huérfanos o incompletos

Elementos que deben clasificarse antes de publicar:

- `curso/modulo-01/presentacion1.html`
- `curso/modulo-02/presentacion1.html`
- `simulador-alumbrado-3.original.html`
- `templates/presentacion.html`
- `templates/modulo.html`
- `templates/quizz.html`, que contiene únicamente `e`
- `prompts/index.md`, vacío
- `prompts/quizz.md`, vacío
- `README.md`, con solo dos líneas

No borrar automáticamente una versión antigua sin compararla con la versión activa. Si contiene contenido no migrado, recuperarlo primero. Después:

- eliminarla;
- moverla a una carpeta de archivo excluida de la publicación; o
- documentar claramente por qué se conserva.

Git ya conserva el historial, por lo que no deben mantenerse copias “original” en producción sin una razón real.

---

### 4.7. Accesibilidad insuficiente

Problemas observados:

- cuestionarios basados en elementos clicables sin interacción completa por teclado;
- muchos botones sin `type="button"`;
- un quiz sin `meta viewport`;
- falta generalizada de `meta description`;
- navegación y componentes interactivos sin estados de foco consistentes;
- uso de `onclick` inline en numerosos componentes;
- menús y sidebars que necesitan atributos ARIA y gestión de foco;
- respuestas de cuestionario comunicadas principalmente mediante color;
- no hay evidencia de pruebas con teclado o lector de pantalla.

Objetivo mínimo: WCAG 2.2 nivel AA en las pantallas principales y componentes reutilizables.

---

### 4.8. JavaScript frágil

Los scripts compartidos asumen que todos los elementos y variables globales existen. Ejemplos:

- `assets/js/curso.js` usa `burger` y `navLinks` sin comprobar nulos.
- `assets/js/presentacion.js` depende de `currentSlide`, `totalSlides`, `slideTitles`, `defaultTitle`, `sidebar`, `overlay`, `progress-fill`, `progress-text` y `top-title`.

Codex debe:

- añadir inicialización explícita;
- usar guardas ante elementos inexistentes;
- evitar contaminar el ámbito global cuando no sea necesario;
- eliminar manejadores inline progresivamente;
- impedir errores de consola en cualquier ruta publicada.

---

### 4.9. Rendimiento y peso

Se han observado:

- CSS repetido dentro de muchas páginas;
- JavaScript repetido o incrustado;
- presentaciones muy grandes;
- `simulador-alumbrado-3.html` de aproximadamente 235 KB;
- `simulador-alumbrado-3.original.html` de aproximadamente 455 KB;
- cargas repetidas de Google Fonts;
- falta de estrategia común de caché, carga diferida o recursos compartidos.

La prioridad no es comprimir a ciegas, sino retirar duplicación, compartir recursos y evitar publicar copias obsoletas.

---

### 4.10. SEO, documentación y publicación

Faltan o son insuficientes:

- `_config.yml`;
- README operativo;
- instrucciones de desarrollo local;
- descripción del proceso de publicación;
- `404.html`;
- metadescripciones;
- Open Graph básico;
- favicon y manifiesto, si se consideran necesarios;
- sitemap y robots coherentes;
- validación automática de enlaces;
- flujo de integración continua;
- política clara de ramas y releases.

---

### 4.11. Seguridad y privacidad

No se han encontrado credenciales evidentes, tokens, claves privadas ni secretos en una revisión estática básica. El proyecto no contiene backend ni autenticación.

Aun así, Codex debe:

- evitar incorporar secretos al repositorio;
- revisar dependencias externas;
- mantener `youtube-nocookie.com` cuando se incrusten vídeos;
- documentar el uso de Google Fonts y recursos de terceros;
- añadir una política de seguridad de contenido razonable solo si no rompe los simuladores;
- no introducir analítica ni cookies sin autorización expresa.

---

## 5. Plan de trabajo obligatorio

### Fase 0 — Seguridad y punto de restauración

1. Leer este archivo completo.
2. Ejecutar `git status`, `git diff`, `git diff --ignore-space-at-eol`, `git log` y `git remote -v`.
3. Confirmar que `origin` es el repositorio de trabajo correcto.
4. No hacer push a `upstream`.
5. Crear una rama de trabajo, por ejemplo `codex/estabilizacion-base`.
6. Crear una copia o tag local de seguridad antes de cambios destructivos.
7. No usar `git reset --hard`, `git clean -fd`, force push ni rebase destructivo sin autorización expresa.

### Fase 1 — Higiene Git

1. Crear `.gitattributes` con una política coherente de finales de línea.
2. Crear `.gitignore` apropiado para macOS, Windows, VS Code, Jekyll y herramientas locales.
3. Normalizar finales de línea en un commit exclusivo.
4. Decidir qué hacer con los dos simuladores no versionados después de compararlos.
5. Mantener separados los commits de normalización y los cambios funcionales.

### Fase 2 — Inventario y fuente de verdad

1. Crear un inventario automático de módulos y recursos reales.
2. Ampliar `_data/modulos.yml` para representar correctamente todos los recursos.
3. Detectar contradicciones entre YAML, rutas, títulos y contenido.
4. Marcar como disponible solo lo que realmente funciona.
5. Crear `DECISIONES_PENDIENTES.md` para conflictos curriculares no resolubles por código.
6. Evitar cambiar contenido técnico sustantivo sin validación de un docente o especialista.

### Fase 3 — Corregir bloqueantes

1. Reparar todas las rutas rotas confirmadas.
2. Corregir errores de copia y pegado.
3. Evitar enlaces generados a archivos inexistentes.
4. Corregir navegación anterior/siguiente para saltar módulos no disponibles.
5. Vincular el simulador real desde una ruta pública estable o mantenerlo oculto hasta que esté validado.
6. Añadir una página 404 útil.

### Fase 4 — Consolidación arquitectónica

1. Elegir una única plantilla activa para páginas de módulo.
2. Elegir una única plantilla activa para presentaciones.
3. Extraer CSS y JavaScript compartidos.
4. Migrar primero un módulo piloto.
5. Validar el módulo piloto visual y funcionalmente.
6. Migrar el resto de uno en uno.
7. Retirar o archivar duplicados solo después de comprobar que no contienen contenido exclusivo.
8. Generar las listas de módulos desde `_data/modulos.yml`, evitando bloques hardcodeados repetidos.

### Fase 5 — Accesibilidad, SEO y robustez

1. Añadir navegación por teclado completa.
2. Añadir foco visible.
3. Convertir opciones de quiz en controles semánticos.
4. Añadir anuncios accesibles para respuestas correctas e incorrectas.
5. Revisar ARIA de menú, sidebar y progreso.
6. Añadir metadatos por página.
7. Corregir jerarquía de encabezados.
8. Revisar contraste.
9. Añadir guardas y manejo de errores en JavaScript.
10. Verificar que no existan errores de consola.

### Fase 6 — Pruebas y automatización

Crear validaciones reproducibles para:

- build de Jekyll;
- enlaces internos sobre el sitio generado;
- HTML;
- YAML;
- JavaScript;
- archivos huérfanos;
- recursos declarados que no existen;
- títulos y números de módulo inconsistentes;
- comprobación de que no queden etiquetas Liquid sin procesar en `_site`;
- smoke tests de las rutas principales;
- vista móvil, tablet y escritorio.

Configurar GitHub Actions para ejecutar estas comprobaciones en pull requests y antes de publicar.

### Fase 7 — Documentación y entrega

Actualizar `README.md` con:

- finalidad del proyecto;
- stack;
- estructura de carpetas;
- ejecución local;
- build;
- pruebas;
- publicación en GitHub Pages;
- cómo crear un módulo;
- cómo crear una presentación;
- cómo añadir material extra;
- cómo integrar un simulador;
- convenciones Git;
- criterios de aceptación.

Crear además:

- `CHANGELOG.md`;
- `DECISIONES_PENDIENTES.md` cuando sea necesario;
- una checklist de publicación.

---

## 6. Reglas de trabajo para Codex

1. Preservar el aspecto visual actual salvo que un cambio sea necesario para coherencia, accesibilidad o funcionamiento.
2. No rediseñar mientras existan bloqueantes funcionales.
3. No inventar módulos, temarios, cifras, disponibilidad o contenido técnico.
4. No afirmar que algo está probado sin ejecutar la prueba.
5. Antes de editar un archivo, localizar dónde se reutiliza.
6. Hacer cambios pequeños y verificables.
7. Ejecutar pruebas después de cada bloque lógico.
8. Si una prueba falla, corregirla antes de avanzar.
9. Mantener commits separados por intención.
10. No mezclar normalización de formato con refactors.
11. No borrar archivos dudosos hasta compararlos.
12. No crear archivos vacíos para silenciar enlaces rotos.
13. No publicar plantillas, originales o borradores como contenido final.
14. No usar rutas absolutas que rompan GitHub Pages en un repositorio de proyecto.
15. Usar `relative_url` o una estrategia equivalente coherente para la base URL.
16. No depender de un servidor backend.
17. No introducir analítica, login, base de datos o APIs sin aprobación.
18. No hacer push, merge o despliegue final sin presentar primero el resumen de cambios y resultados de pruebas.
19. No modificar `main` directamente salvo autorización expresa.
20. Mantener siempre una ruta de reversión clara.

---

## 7. Convenciones recomendadas

### Git

- Rama principal protegida: `main`.
- Ramas de trabajo: `codex/<objetivo>` o `fix/<objetivo>`.
- Commits en español o inglés, pero siempre consistentes y descriptivos.
- Ejemplos:
  - `chore: normaliza finales de línea`
  - `fix: corrige rutas de simuladores`
  - `refactor: centraliza metadatos de módulos`
  - `test: añade comprobación de enlaces internos`
  - `docs: documenta publicación en GitHub Pages`

### HTML

- HTML semántico.
- Un solo `h1` principal por página.
- Controles nativos siempre que sea posible.
- Sin estilos inline nuevos salvo excepción justificada.
- Sin eventos inline nuevos.

### CSS

- Variables globales centralizadas.
- Mobile first.
- Componentes reutilizables.
- Estados `hover`, `focus-visible`, `active` y `disabled`.
- Respetar `prefers-reduced-motion`.

### JavaScript

- JavaScript nativo modular y defensivo.
- Sin dependencias globales implícitas.
- Sin errores de consola.
- Progresive enhancement: el contenido básico debe seguir siendo accesible si falla JavaScript.

### Jekyll

- Datos estructurales en `_data`.
- Componentes comunes en `_includes`.
- Estructuras de página en `_layouts`.
- Rutas compatibles con la `baseurl` de GitHub Pages.
- Evitar duplicar navegación en HTML hardcodeado.

---

## 8. Criterios de aceptación

El trabajo de estabilización no se considerará terminado hasta cumplir todos estos puntos:

- [ ] El repositorio no muestra cambios masivos causados solo por CRLF/LF.
- [ ] El estado Git queda limpio al finalizar los commits.
- [ ] No se ha perdido contenido del usuario.
- [ ] Existe una única fuente de verdad para los módulos.
- [ ] Cada módulo marcado como disponible tiene todos los recursos que anuncia.
- [ ] Ningún enlace interno publicado devuelve 404.
- [ ] La navegación anterior/siguiente no apunta a módulos inexistentes.
- [ ] No quedan errores de copia y pegado en títulos, footer, breadcrumbs o JavaScript.
- [ ] No se publican archivos de borrador, plantilla u originales innecesarios.
- [ ] El sitio se genera correctamente con Jekyll.
- [ ] No quedan etiquetas Liquid sin procesar en el resultado publicado.
- [ ] Las rutas funcionan bajo la base URL del repositorio de GitHub Pages.
- [ ] No hay errores de consola en las rutas principales.
- [ ] Las páginas principales funcionan a 360 px, 768 px y 1440 px.
- [ ] Menús, presentaciones y cuestionarios se pueden usar con teclado.
- [ ] El contraste y los estados de foco son adecuados.
- [ ] Existe validación automática de enlaces y estructura.
- [ ] GitHub Actions finaliza correctamente.
- [ ] README explica cómo trabajar y publicar el proyecto.
- [ ] Se entrega un resumen de cambios, pruebas ejecutadas, riesgos y decisiones pendientes.

---

## 9. Primera entrega esperada de Codex

Antes de acometer una refactorización grande, Codex debe entregar:

1. estado inicial de Git;
2. rama creada;
3. inventario de archivos y rutas;
4. lista priorizada de incidencias P0, P1 y P2;
5. propuesta de fuente de verdad para módulos;
6. decisión sobre los archivos duplicados, sin borrarlos todavía;
7. plan de commits;
8. pruebas que va a ejecutar;
9. bloqueos que requieran decisión del propietario.

Después puede implementar de forma autónoma todas las correcciones no ambiguas de las fases 0 a 3. Al terminar, debe detenerse y presentar resultados antes de iniciar la consolidación completa de la fase 4.

---

## 10. Resultado esperado

El resultado debe ser una plataforma estática profesional, coherente, fácil de mantener y desplegable en GitHub Pages, con:

- navegación fiable;
- módulos consistentes;
- diseño unificado;
- presentaciones reutilizables;
- simuladores correctamente integrados;
- accesibilidad suficiente;
- documentación completa;
- pruebas automáticas;
- historial Git limpio;
- posibilidad de continuar el desarrollo desde Codex App y revisar manualmente en VS Code.

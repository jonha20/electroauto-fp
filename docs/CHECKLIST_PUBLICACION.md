# Checklist de publicación

## Antes de abrir una pull request

- [ ] Trabajar fuera de `main`.
- [ ] Revisar `git status` y confirmar que no se incluyen archivos del usuario por accidente.
- [ ] Ejecutar `node scripts/inventory.mjs`.
- [ ] Ejecutar `node scripts/validate-source.mjs`.
- [ ] Ejecutar `node scripts/validate-accessibility.mjs`.
- [ ] Ejecutar `node scripts/check-javascript.mjs`.
- [ ] Ejecutar `git diff --check`.
- [ ] Confirmar que no hay secretos, tokens ni credenciales en el diff.

## Sobre el sitio generado

- [ ] Generar `_site` mediante un flujo de GitHub Pages autorizado.
- [ ] Ejecutar `node scripts/validate-build.mjs _site`.
- [ ] Confirmar que no quedan etiquetas Liquid sin procesar.
- [ ] Comprobar enlaces internos bajo `/electroauto-fp`.
- [ ] Verificar que borradores, plantillas y originales no se publican.

## Revisión manual

- [ ] Probar portada, curso, módulos publicados, presentaciones y quiz.
- [ ] Revisar a 360 px, 768 px y 1440 px.
- [ ] Navegar solo con teclado, incluido Escape en los menús.
- [ ] Comprobar anterior/siguiente y los saltos entre partes de presentaciones divididas.
- [ ] Probar respuesta correcta e incorrecta, resumen, reinicio y foco de cada cuestionario.
- [ ] Comprobar foco visible y mensajes que no dependan solo del color.
- [ ] Revisar consola del navegador sin errores.
- [ ] Confirmar que los títulos y recursos coinciden con `_data/modulos.yml`.

## Publicación

- [ ] Revisar los commits y el resumen de pruebas.
- [ ] Obtener aprobación del propietario para push, merge y despliegue.
- [ ] No publicar módulos o simuladores con decisiones pendientes.
- [ ] Verificar la URL pública después del despliegue.

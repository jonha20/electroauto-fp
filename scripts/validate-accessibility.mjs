import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const issues = [];

function read(localPath) {
  return readFileSync(join(root, localPath), 'utf8');
}

function requirePattern(localPath, content, pattern, message) {
  if (!pattern.test(content)) issues.push(`${localPath}: ${message}`);
}

function validatePage(localPath) {
  const content = read(localPath);
  requirePattern(localPath, content, /<meta\s+name=["']description["']/i, 'falta meta description');
  requirePattern(localPath, content, /<main\b/i, 'falta landmark main');
  requirePattern(localPath, content, /class=["'][^"']*\bskip-link\b/i, 'falta enlace para saltar al contenido');
  const h1Count = (content.match(/<h1\b/gi) ?? []).length;
  if (h1Count !== 1) issues.push(`${localPath}: contiene ${h1Count} encabezados h1; se esperaba 1`);

  for (const match of content.matchAll(/<button\b([^>]*)>/gi)) {
    if (!/\btype\s*=\s*["'](?:button|reset|submit)["']/i.test(match[1])) {
      const line = content.slice(0, match.index).split(/\r?\n/).length;
      issues.push(`${localPath}:${line}: button sin type explícito`);
    }
  }
}

function validateQuizQuestions(localPath, content) {
  const questions = content.split(/<div\b[^>]*class=["'][^"']*\bquiz-question\b[^"']*["'][^>]*>/i).slice(1);
  questions.forEach((question, questionIndex) => {
    const correctAnswers = (question.match(/data-quiz-correct=["']true["']/gi) ?? []).length;
    if (correctAnswers !== 1) issues.push(`${localPath}: pregunta ${questionIndex + 1} declara ${correctAnswers} respuestas correctas; se esperaba 1`);
    requirePattern(localPath, question, /class=["'][^"']*\bquiz-feedback\b[^"']*["'][^>]*role=["']status["']/i, `pregunta ${questionIndex + 1} sin resultado textual`);
  });
}

function validateQuizRelationships(localPath, content) {
  const groups = [...content.matchAll(/<div\b([^>]*)class=["'][^"']*\bquiz-question\b[^"']*["']([^>]*)>/gi)];
  groups.forEach((group, questionIndex) => {
    const attributes = `${group[1]} ${group[2]}`;
    if (!/role=["']group["']/i.test(attributes) || !/aria-labelledby=["'][^"']+["']/i.test(attributes)) {
      issues.push(`${localPath}: pregunta ${questionIndex + 1} sin agrupación accesible`);
    }
  });
  for (const option of content.matchAll(/<button\b([^>]*)class=["'][^"']*\b(?:quiz-option|qopt)\b[^"']*["']([^>]*)>/gi)) {
    if (!/aria-describedby=["'][^"']+["']/i.test(`${option[1]} ${option[2]}`)) {
      issues.push(`${localPath}: opción de cuestionario sin descripción asociada`);
    }
  }
}

function validateTableWrappers(localPath, content) {
  const tableCount = (content.match(/<table\b[^>]*class=["'][^"']*\b(?:data-table|color-table)\b/gi) ?? []).length;
  const wrappedCount = (content.match(/<div\b[^>]*class=["'][^"']*\btable-wrapper\b[^"']*["'][^>]*>\s*<table\b/gi) ?? []).length;
  if (tableCount > 0 && wrappedCount !== tableCount) {
    issues.push(`${localPath}: ${tableCount - wrappedCount} tabla(s) sin envoltorio desplazable (table-wrapper), riesgo de desbordamiento horizontal`);
  }
}

[
  'index.html',
  'curso/index.html',
  '_layouts/modulo.html',
  'curso/modulo-01/presentacion.html',
  'curso/modulo-02/presentacion.html',
  'curso/modulo-02/presentacion-2.html',
  'curso/modulo-03/presentacion.html',
  'curso/modulo-04/quizz.html',
  'curso/modulo-04/presentacion.html',
  'curso/modulo-05/presentacion.html',
  'curso/modulo-07/presentacion.html',
  'curso/modulo-07/presentacion-2.html',
  'diagnostico-conversacional/index.html',
].forEach(validatePage);

[
  'curso/modulo-01/presentacion.html',
  'curso/modulo-02/presentacion.html',
  'curso/modulo-02/presentacion-2.html',
  'curso/modulo-03/presentacion.html',
  'curso/modulo-07/presentacion.html',
  'curso/modulo-07/presentacion-2.html',
].forEach((localPath) => validateTableWrappers(localPath, read(localPath)));

const nav = read('_includes/nav.html');
requirePattern('_includes/nav.html', nav, /<button\b[^>]*aria-controls=["']navLinks["'][^>]*aria-expanded=["']false["']/i, 'el menú no declara controles y estado');

const quizPath = 'curso/modulo-04/quizz.html';
const quiz = read(quizPath);
if (/\son[a-z]+\s*=/i.test(quiz)) issues.push(`${quizPath}: conserva manejadores de eventos inline`);
requirePattern(quizPath, quiz, /role=["']status["'][^>]*aria-live=["']polite["']/i, 'el resultado no se anuncia a tecnologías de apoyo');
requirePattern(quizPath, quiz, /data-correct=["']true["']/i, 'no hay respuesta correcta declarada sin JavaScript inline');

requirePattern(quizPath, quiz, /data-quiz-summary[^>]*role=["']status["'][^>]*aria-live=["']polite["']/i, 'falta un resumen textual anunciado');
requirePattern(quizPath, quiz, /<button\b[^>]*type=["']reset["'][^>]*data-quiz-reset/i, 'falta un control semántico para reiniciar');
for (const [questionIndex, fieldset] of [...quiz.matchAll(/<fieldset\b[\s\S]*?<\/fieldset>/gi)].entries()) {
  const correctAnswers = (fieldset[0].match(/data-correct=["']true["']/gi) ?? []).length;
  if (correctAnswers !== 1) issues.push(`${quizPath}: pregunta ${questionIndex + 1} declara ${correctAnswers} respuestas correctas; se esperaba 1`);
  requirePattern(quizPath, fieldset[0], /class=["'][^"']*\bfeedback\b[^"']*["'][^>]*role=["']status["']/i, `pregunta ${questionIndex + 1} sin resultado textual`);
}

const presentationPath = 'curso/modulo-03/presentacion.html';
const presentation = read(presentationPath);
validateQuizQuestions(presentationPath, presentation);
if (/\son[a-z]+\s*=/i.test(presentation)) issues.push(`${presentationPath}: conserva manejadores de eventos inline`);
requirePattern(presentationPath, presentation, /class=["']menu-btn["'][^>]*aria-controls=["']sidebar["'][^>]*aria-expanded=["']false["']/i, 'el menú lateral no declara controles y estado');
requirePattern(presentationPath, presentation, /<nav\b[^>]*id=["']sidebar["'][^>]*aria-hidden=["']true["'][^>]*\binert\b/i, 'el menú lateral cerrado permanece en el orden de tabulación');
requirePattern(presentationPath, presentation, /role=["']progressbar["'][^>]*aria-valuemin=["']1["'][^>]*aria-valuemax=["']12["']/i, 'el progreso no tiene semántica accesible');
requirePattern(presentationPath, presentation, /class=["']quiz-option["'][^>]*data-quiz-correct=["']true["']/i, 'el quiz no usa botones declarativos');
requirePattern(presentationPath, presentation, /class=["']quiz-feedback["'][^>]*role=["']status["'][^>]*aria-live=["']polite["'][^>]*aria-atomic=["']true["']/i, 'el quiz no anuncia resultados');
requirePattern(presentationPath, presentation, /data-quiz-summary[^>]*role=["']status["'][^>]*aria-live=["']polite["']/i, 'el quiz no ofrece resumen textual');
requirePattern(presentationPath, presentation, /<button\b[^>]*type=["']button["'][^>]*data-quiz-reset/i, 'el quiz no ofrece reinicio');

const moduleOnePath = 'curso/modulo-01/presentacion.html';
const moduleOne = read(moduleOnePath);
validateQuizQuestions(moduleOnePath, moduleOne);
validateQuizRelationships(moduleOnePath, moduleOne);
if (/\son[a-z]+\s*=/i.test(moduleOne)) issues.push(`${moduleOnePath}: conserva manejadores de eventos inline`);
requirePattern(moduleOnePath, moduleOne, /class=["']menu-btn["'][^>]*aria-controls=["']sidebar["'][^>]*aria-expanded=["']false["']/i, 'el menú lateral no declara controles y estado');
requirePattern(moduleOnePath, moduleOne, /<nav\b[^>]*id=["']sidebar["'][^>]*aria-hidden=["']true["'][^>]*\binert\b/i, 'el menú lateral cerrado permanece en el orden de tabulación');
requirePattern(moduleOnePath, moduleOne, /role=["']progressbar["'][^>]*aria-valuemin=["']1["'][^>]*aria-valuemax=["']16["']/i, 'el progreso no tiene semántica accesible');
requirePattern(moduleOnePath, moduleOne, /class=["']quiz-option["'][^>]*data-quiz-correct=["']true["']/i, 'el quiz no usa botones declarativos');
requirePattern(moduleOnePath, moduleOne, /class=["']quiz-feedback["'][^>]*role=["']status["'][^>]*aria-live=["']polite["']/i, 'el quiz no anuncia resultados');
requirePattern(moduleOnePath, moduleOne, /data-quiz-summary[^>]*role=["']status["'][^>]*aria-live=["']polite["']/i, 'el quiz no ofrece resumen textual');
requirePattern(moduleOnePath, moduleOne, /<button\b[^>]*type=["']button["'][^>]*data-quiz-reset/i, 'el quiz no ofrece reinicio');

const moduleTwoPartOnePath = 'curso/modulo-02/presentacion.html';
const moduleTwoPartOne = read(moduleTwoPartOnePath);
if (/\son[a-z]+\s*=/i.test(moduleTwoPartOne)) issues.push(`${moduleTwoPartOnePath}: conserva manejadores de eventos inline`);
requirePattern(moduleTwoPartOnePath, moduleTwoPartOne, /class=["']menu-btn["'][^>]*aria-controls=["']sidebar["'][^>]*aria-expanded=["']false["']/i, 'el menú lateral no declara controles y estado');
requirePattern(moduleTwoPartOnePath, moduleTwoPartOne, /<nav\b[^>]*id=["']sidebar["'][^>]*aria-hidden=["']true["'][^>]*\binert\b/i, 'el menú lateral cerrado permanece en el orden de tabulación');
requirePattern(moduleTwoPartOnePath, moduleTwoPartOne, /role=["']progressbar["'][^>]*aria-valuemin=["']1["'][^>]*aria-valuemax=["']22["']/i, 'el progreso no tiene semántica accesible');
requirePattern(moduleTwoPartOnePath, moduleTwoPartOne, /<a\b[^>]*href=["']presentacion-2\.html#slide-0["'][^>]*>[\s\S]*?Siguiente[\s\S]*?<\/a>/i, 'falta transición accesible a la segunda parte');
if (/\$\d+/.test(moduleTwoPartOne)) issues.push(`${moduleTwoPartOnePath}: conserva marcadores de sustitución`);

const moduleTwoPartTwoPath = 'curso/modulo-02/presentacion-2.html';
const moduleTwoPartTwo = read(moduleTwoPartTwoPath);
validateQuizQuestions(moduleTwoPartTwoPath, moduleTwoPartTwo);
validateQuizRelationships(moduleTwoPartTwoPath, moduleTwoPartTwo);
if (/\son[a-z]+\s*=/i.test(moduleTwoPartTwo)) issues.push(`${moduleTwoPartTwoPath}: conserva manejadores de eventos inline`);
requirePattern(moduleTwoPartTwoPath, moduleTwoPartTwo, /class=["']menu-btn["'][^>]*aria-controls=["']sidebar["'][^>]*aria-expanded=["']false["']/i, 'el menú lateral no declara controles y estado');
requirePattern(moduleTwoPartTwoPath, moduleTwoPartTwo, /<nav\b[^>]*id=["']sidebar["'][^>]*aria-hidden=["']true["'][^>]*\binert\b/i, 'el menú lateral cerrado permanece en el orden de tabulación');
requirePattern(moduleTwoPartTwoPath, moduleTwoPartTwo, /role=["']progressbar["'][^>]*aria-valuemin=["']1["'][^>]*aria-valuemax=["']22["']/i, 'el progreso no tiene semántica accesible');
requirePattern(moduleTwoPartTwoPath, moduleTwoPartTwo, /data-quiz-summary[^>]*role=["']status["'][^>]*aria-live=["']polite["']/i, 'el quiz no ofrece resumen textual');
requirePattern(moduleTwoPartTwoPath, moduleTwoPartTwo, /<button\b[^>]*type=["']button["'][^>]*data-quiz-reset/i, 'el quiz no ofrece reinicio');
requirePattern(moduleTwoPartTwoPath, moduleTwoPartTwo, /<a\b[^>]*href=["']presentacion\.html["'][^>]*>[\s\S]*?Volver al inicio[\s\S]*?<\/a>/i, 'falta retorno accesible a la primera parte');
requirePattern(moduleTwoPartTwoPath, moduleTwoPartTwo, /<a\b[^>]*href=["']presentacion\.html#slide-21["'][^>]*>[\s\S]*?Anterior[\s\S]*?<\/a>/i, 'falta transición accesible desde la primera diapositiva');
if (/\$\d+/.test(moduleTwoPartTwo)) issues.push(`${moduleTwoPartTwoPath}: conserva marcadores de sustitución`);

const moduleSevenPartOnePath = 'curso/modulo-07/presentacion.html';
const moduleSevenPartOne = read(moduleSevenPartOnePath);
if (/\son[a-z]+\s*=/i.test(moduleSevenPartOne)) issues.push(`${moduleSevenPartOnePath}: conserva manejadores de eventos inline`);
requirePattern(moduleSevenPartOnePath, moduleSevenPartOne, /class=["']menu-btn["'][^>]*aria-controls=["']sidebar["'][^>]*aria-expanded=["']false["']/i, 'el menú lateral no declara controles y estado');
requirePattern(moduleSevenPartOnePath, moduleSevenPartOne, /<nav\b[^>]*id=["']sidebar["'][^>]*aria-hidden=["']true["'][^>]*\binert\b/i, 'el menú lateral cerrado permanece en el orden de tabulación');
requirePattern(moduleSevenPartOnePath, moduleSevenPartOne, /role=["']progressbar["'][^>]*aria-valuemin=["']1["'][^>]*aria-valuemax=["']17["']/i, 'el progreso no tiene semántica accesible');
requirePattern(moduleSevenPartOnePath, moduleSevenPartOne, /data-slide-previous/i, 'falta control anterior declarativo');
requirePattern(moduleSevenPartOnePath, moduleSevenPartOne, /data-slide-next/i, 'falta control siguiente declarativo');
if (/_origGoToSlide|function\s+bottom(?:Prev|Next)/.test(moduleSevenPartOne)) issues.push(`${moduleSevenPartOnePath}: conserva navegación inferior duplicada`);
if (/<button\b[^>]*class=["'][^"']*\bindex-item\b[^"']*["'][^>]*>\s*<div/i.test(moduleSevenPartOne)) issues.push(`${moduleSevenPartOnePath}: el índice usa contenido no válido dentro de button`);
requirePattern(moduleSevenPartOnePath, moduleSevenPartOne, /const\s+PART_LAST_SLIDES\s*=/i, 'faltan límites declarados para navegar entre partes');

const moduleSevenPartTwoPath = 'curso/modulo-07/presentacion-2.html';
const moduleSevenPartTwo = read(moduleSevenPartTwoPath);
if (/\son[a-z]+\s*=/i.test(moduleSevenPartTwo)) issues.push(`${moduleSevenPartTwoPath}: conserva manejadores de eventos inline`);
requirePattern(moduleSevenPartTwoPath, moduleSevenPartTwo, /class=["']menu-btn["'][^>]*aria-controls=["']sidebar["'][^>]*aria-expanded=["']false["']/i, 'el menú lateral no declara controles y estado');
requirePattern(moduleSevenPartTwoPath, moduleSevenPartTwo, /<nav\b[^>]*id=["']sidebar["'][^>]*aria-hidden=["']true["'][^>]*\binert\b/i, 'el menú lateral cerrado permanece en el orden de tabulación');
requirePattern(moduleSevenPartTwoPath, moduleSevenPartTwo, /role=["']progressbar["'][^>]*aria-valuemin=["']1["'][^>]*aria-valuemax=["']16["']/i, 'el progreso no tiene semántica accesible');
requirePattern(moduleSevenPartTwoPath, moduleSevenPartTwo, /data-slide-previous/i, 'falta control anterior declarativo');
requirePattern(moduleSevenPartTwoPath, moduleSevenPartTwo, /data-slide-next/i, 'falta control siguiente declarativo');
if (/_origGoToSlide|function\s+bottom(?:Prev|Next)/.test(moduleSevenPartTwo)) issues.push(`${moduleSevenPartTwoPath}: conserva navegación inferior duplicada`);
if (/<button\b[^>]*class=["'][^"']*\bindex-item\b[^"']*["'][^>]*>\s*<div/i.test(moduleSevenPartTwo)) issues.push(`${moduleSevenPartTwoPath}: el índice usa contenido no válido dentro de button`);
requirePattern(moduleSevenPartTwoPath, moduleSevenPartTwo, /const\s+PART_LAST_SLIDES\s*=/i, 'faltan límites declarados para navegar entre partes');
requirePattern(moduleSevenPartTwoPath, moduleSevenPartTwo, /const\s+CURRENT_PART\s*=\s*2\s*;/i, 'la segunda parte no declara su índice');
requirePattern(moduleSevenPartTwoPath, moduleSevenPartTwo, /const\s+PART_LAST_SLIDES\s*=\s*\{\s*1:\s*16,\s*2:\s*15\s*\}/i, 'los límites entre partes son incorrectos');
if (/\$\d+/.test(moduleSevenPartTwo)) issues.push(`${moduleSevenPartTwoPath}: conserva marcadores de sustitución`);

const presentationCssPath = 'assets/css/presentacion.css';
const presentationCss = read(presentationCssPath);
requirePattern(presentationCssPath, presentationCss, /\.diagram\s+svg\s*\{[^}]*max-width:\s*100%/i, 'los diagramas SVG no se adaptan al ancho móvil');
requirePattern(presentationCssPath, presentationCss, /\*\s*\{[^}]*min-width:\s*0/i, 'los hijos de grid\/flex no pueden encogerse por debajo de su contenido en móvil');
requirePattern(presentationCssPath, presentationCss, /\.table-wrapper\s*\{[^}]*overflow-x:\s*auto/i, 'falta el envoltorio desplazable para tablas anchas en móvil');
requirePattern(presentationCssPath, presentationCss, /\.block-title\s*\{[^}]*overflow-wrap:\s*anywhere/i, 'los títulos de bloque largos pueden desbordar en móvil');

const sharedPresentationScriptPath = 'assets/js/presentacion.js';
const sharedPresentationScript = read(sharedPresentationScriptPath);
if (/window\.(?:toggleSidebar|goToSlide|ans|navItemClick)\s*=/.test(sharedPresentationScript)) {
  issues.push(`${sharedPresentationScriptPath}: exporta funciones globales heredadas`);
}
if (/function\s+ans\s*\(/.test(sharedPresentationScript)) issues.push(`${sharedPresentationScriptPath}: conserva manejador de quiz heredado`);

const documentPresentationPath = 'curso/modulo-05/presentacion.html';
const documentPresentation = read(documentPresentationPath);
if (/\son[a-z]+\s*=/i.test(documentPresentation)) issues.push(`${documentPresentationPath}: conserva manejadores de eventos inline`);
requirePattern(documentPresentationPath, documentPresentation, /class=["']nav-toggle["'][^>]*aria-controls=["']presentation-menu["'][^>]*aria-expanded=["']false["']/i, 'el menú móvil no declara controles y estado');
requirePattern(documentPresentationPath, documentPresentation, /id=["']presentation-menu["']/i, 'el menú móvil carece de identificador accesible');

const moduleFourPresentationPath = 'curso/modulo-04/presentacion.html';
const moduleFourPresentation = read(moduleFourPresentationPath);
validateQuizQuestions(moduleFourPresentationPath, moduleFourPresentation);
validateQuizRelationships(moduleFourPresentationPath, moduleFourPresentation);
if (/\son[a-z]+\s*=/i.test(moduleFourPresentation)) issues.push(`${moduleFourPresentationPath}: conserva manejadores de eventos inline`);
requirePattern(moduleFourPresentationPath, moduleFourPresentation, /class=["']menu-btn["'][^>]*aria-controls=["']sidebar["'][^>]*aria-expanded=["']false["']/i, 'el menú lateral no declara controles y estado');
requirePattern(moduleFourPresentationPath, moduleFourPresentation, /<nav\b[^>]*id=["']sidebar["'][^>]*aria-hidden=["']true["'][^>]*\binert\b/i, 'el menú lateral cerrado permanece en el orden de tabulación');
requirePattern(moduleFourPresentationPath, moduleFourPresentation, /role=["']progressbar["'][^>]*aria-valuemin=["']1["'][^>]*aria-valuemax=["']11["']/i, 'el progreso no tiene semántica accesible');
requirePattern(moduleFourPresentationPath, moduleFourPresentation, /class=["'][^"']*\bqopt\b[^"']*["'][^>]*data-quiz-correct=["']true["']/i, 'el quiz no usa botones declarativos');
requirePattern(moduleFourPresentationPath, moduleFourPresentation, /class=["'][^"']*\bquiz-feedback\b[^"']*["'][^>]*role=["']status["'][^>]*aria-live=["']polite["']/i, 'el quiz no anuncia resultados');
requirePattern(moduleFourPresentationPath, moduleFourPresentation, /data-quiz-summary[^>]*role=["']status["'][^>]*aria-live=["']polite["']/i, 'el quiz no ofrece resumen textual');
requirePattern(moduleFourPresentationPath, moduleFourPresentation, /<button\b[^>]*type=["']button["'][^>]*data-quiz-reset/i, 'el quiz no ofrece reinicio');
requirePattern(moduleFourPresentationPath, moduleFourPresentation, /<script\b[^>]*src=["']\.\.\/\.\.\/assets\/js\/presentacion-modulo04\.js["']/i, 'falta JavaScript externo del módulo');
const moduleFourScriptPath = 'assets/js/presentacion-modulo04.js';
const moduleFourScript = read(moduleFourScriptPath);
requirePattern(moduleFourScriptPath, moduleFourScript, /createElement\(["']button["']\)/i, 'el conversor binario no crea botones semánticos');
requirePattern(moduleFourScriptPath, moduleFourScript, /aria-pressed/i, 'el conversor binario no expone su estado');
requirePattern(moduleFourScriptPath, moduleFourScript, /isInteractiveTarget\(event\.target\)/i, 'el teclado global no protege controles interactivos');
requirePattern(moduleFourPresentationPath, moduleFourPresentation, /id=["']binResult["'][^>]*role=["']status["'][^>]*aria-live=["']polite["']/i, 'el resultado binario no se anuncia');

const diagnosticoPath = 'diagnostico-conversacional/index.html';
const diagnostico = read(diagnosticoPath);
if (/\son[a-z]+\s*=/i.test(diagnostico)) issues.push(`${diagnosticoPath}: conserva manejadores de eventos inline`);
if (/<iframe\b/i.test(diagnostico)) issues.push(`${diagnosticoPath}: incrusta un iframe`);
if (/aria-disabled/i.test(diagnostico)) issues.push(`${diagnosticoPath}: usa aria-disabled junto al atributo nativo disabled (ARIA redundante)`);
requirePattern(diagnosticoPath, diagnostico, /class=["'][^"']*\baviso-educativo\b/i, 'falta el aviso educativo accesible');
requirePattern(diagnosticoPath, diagnostico, /<a\b[^>]*href=["']\{\{\s*herramienta\.url\s*\}\}["'][^>]*target=["']_blank["'][^>]*rel=["']noopener noreferrer["']/i, 'el enlace externo no declara target="_blank" y rel="noopener noreferrer"');
requirePattern(diagnosticoPath, diagnostico, /Se abre en una pestaña nueva/i, 'falta indicación textual de apertura en pestaña nueva');
requirePattern(diagnosticoPath, diagnostico, /<button\b[^>]*type=["']button["'][^>]*disabled/i, 'el estado desactivado no usa un botón nativo deshabilitado');

if (issues.length > 0) {
  console.error(`Accesibilidad fuente: ${issues.length} fallo(s)`);
  issues.forEach((issue) => console.error(`- ${issue}`));
  process.exit(1);
}

console.log('Accesibilidad fuente: OK (13 páginas y navegación compartida)');

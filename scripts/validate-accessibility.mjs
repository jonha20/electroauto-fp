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

[
  'index.html',
  'curso/index.html',
  '_layouts/modulo.html',
  'curso/modulo-01/presentacion.html',
  'curso/modulo-02/presentacion.html',
  'curso/modulo-03/presentacion.html',
  'curso/modulo-04/quizz.html',
  'curso/modulo-05/presentacion.html',
].forEach(validatePage);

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

const documentPresentationPath = 'curso/modulo-05/presentacion.html';
const documentPresentation = read(documentPresentationPath);
if (/\son[a-z]+\s*=/i.test(documentPresentation)) issues.push(`${documentPresentationPath}: conserva manejadores de eventos inline`);
requirePattern(documentPresentationPath, documentPresentation, /class=["']nav-toggle["'][^>]*aria-controls=["']presentation-menu["'][^>]*aria-expanded=["']false["']/i, 'el menú móvil no declara controles y estado');
requirePattern(documentPresentationPath, documentPresentation, /id=["']presentation-menu["']/i, 'el menú móvil carece de identificador accesible');

if (issues.length > 0) {
  console.error(`Accesibilidad fuente: ${issues.length} fallo(s)`);
  issues.forEach((issue) => console.error(`- ${issue}`));
  process.exit(1);
}

console.log('Accesibilidad fuente: OK (8 páginas y navegación compartida)');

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

  for (const match of content.matchAll(/<button\b([^>]*)>/gi)) {
    if (!/\btype\s*=\s*["']button["']/i.test(match[1])) {
      const line = content.slice(0, match.index).split(/\r?\n/).length;
      issues.push(`${localPath}:${line}: button sin type="button"`);
    }
  }
}

['index.html', 'curso/index.html', '_layouts/modulo.html', 'curso/modulo-04/quizz.html'].forEach(validatePage);

const nav = read('_includes/nav.html');
requirePattern('_includes/nav.html', nav, /<button\b[^>]*aria-controls=["']navLinks["'][^>]*aria-expanded=["']false["']/i, 'el menú no declara controles y estado');

const quizPath = 'curso/modulo-04/quizz.html';
const quiz = read(quizPath);
if (/\son[a-z]+\s*=/i.test(quiz)) issues.push(`${quizPath}: conserva manejadores de eventos inline`);
requirePattern(quizPath, quiz, /role=["']status["'][^>]*aria-live=["']polite["']/i, 'el resultado no se anuncia a tecnologías de apoyo');
requirePattern(quizPath, quiz, /data-correct=["']true["']/i, 'no hay respuesta correcta declarada sin JavaScript inline');

if (issues.length > 0) {
  console.error(`Accesibilidad fuente: ${issues.length} fallo(s)`);
  issues.forEach((issue) => console.error(`- ${issue}`));
  process.exit(1);
}

console.log('Accesibilidad fuente: OK (4 páginas y navegación compartida)');

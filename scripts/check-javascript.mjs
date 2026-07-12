import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const scanRoot = process.argv[2] ? resolve(root, process.argv[2]) : root;
const failures = [];
let checked = 0;
let skippedLiquid = 0;

function listFiles(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = join(directory, entry.name);
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === '_site') return [];
    return entry.isDirectory() ? listFiles(fullPath) : [fullPath];
  });
}

function checkSyntax(label, source) {
  if (source.includes('{{') || source.includes('{%')) {
    skippedLiquid += 1;
    return;
  }
  const result = spawnSync(process.execPath, ['--check', '-'], { input: source, encoding: 'utf8' });
  checked += 1;
  if (result.status !== 0) failures.push(`${label}: ${result.stderr.trim().split(/\r?\n/).at(-1)}`);
}

listFiles(scanRoot).forEach((filePath) => {
  if (extname(filePath) === '.js' || extname(filePath) === '.mjs') {
    if (!relative(root, filePath).startsWith('scripts')) checkSyntax(relative(root, filePath), readFileSync(filePath, 'utf8'));
    return;
  }
  if (extname(filePath) !== '.html') return;
  const content = readFileSync(filePath, 'utf8');
  let inlineIndex = 0;
  for (const match of content.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\bsrc\s*=/.test(match[1])) continue;
    if (/\btype\s*=\s*["'](?!module|text\/javascript)[^"']+["']/i.test(match[1])) continue;
    inlineIndex += 1;
    checkSyntax(`${relative(root, filePath)} script ${inlineIndex}`, match[2]);
  }
});

if (scanRoot === root) {
  const cursoScript = readFileSync(join(root, 'assets', 'js', 'curso.js'), 'utf8');
  const nullDom = {
    document: {
      getElementById: () => null,
      querySelectorAll: () => [],
    },
    IntersectionObserver: class { observe() {} },
  };
  try {
    vm.runInNewContext(cursoScript, nullDom, { filename: 'assets/js/curso.js' });
  } catch (error) {
    failures.push(`assets/js/curso.js DOM parcial: ${error.name}: ${error.message}`);
  }
}

if (failures.length > 0) {
  console.error(`JavaScript: ${failures.length} fallo(s)`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`JavaScript: OK (${checked} scripts; ${skippedLiquid} omitidos por Liquid)`);

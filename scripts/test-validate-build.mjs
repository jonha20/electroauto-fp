import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadFlatSequence } from './lib/yaml-lite.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const validator = join(root, 'scripts', 'validate-build.mjs');
const modules = loadFlatSequence(join(root, '_data', 'modulos.yml'));
const failures = [];

function write(localRoot, localPath, content = '') {
  const target = join(localRoot, localPath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content, 'utf8');
}

function createFixture() {
  const fixtureRoot = mkdtempSync(join(tmpdir(), 'electroauto-build-'));
  const siteRoot = join(fixtureRoot, '_site');
  mkdirSync(siteRoot);
  write(siteRoot, 'index.html', '<a href="/electroauto-fp/curso/">Curso</a>');
  write(siteRoot, '404.html', '<a href="/electroauto-fp/">Inicio</a>');
  write(siteRoot, 'curso/index.html', '<a href="/electroauto-fp/">Inicio</a>');
  write(siteRoot, 'diagnostico-conversacional/index.html', '<a href="/electroauto-fp/">Inicio</a>');
  write(siteRoot, 'simuladores/alumbrado/index.html', '<a href="/electroauto-fp/">Inicio</a>');
  modules.filter((module) => module.publicar && module.ruta_publica).forEach((module) => {
    write(siteRoot, `curso/${module.slug}/index.html`, '<a href="/electroauto-fp/curso/">Curso</a>');
  });
  return { fixtureRoot, siteRoot };
}

function runCase(name, mutate, expectedStatus, expectedText) {
  const { fixtureRoot, siteRoot } = createFixture();
  try {
    mutate(siteRoot);
    const result = spawnSync(process.execPath, [validator, siteRoot], { encoding: 'utf8' });
    const output = `${result.stdout}\n${result.stderr}`;
    if (result.status !== expectedStatus || (expectedText && !output.includes(expectedText))) {
      failures.push(`${name}: estado ${result.status}; salida ${output.trim()}`);
    }
  } finally {
    rmSync(fixtureRoot, { recursive: true, force: true });
  }
}

runCase('sitio válido', () => {}, 0, 'Build: OK');

runCase('raíz exacta de baseurl', (siteRoot) => {
  write(siteRoot, 'index.html', '<a href="/electroauto-fp">Inicio</a>');
}, 0, 'Build: OK');

runCase('URL externa protocol-relative', (siteRoot) => {
  write(siteRoot, 'index.html', '<script src="//cdn.example.com/app.js"></script>');
}, 0, 'Build: OK');

runCase('ruta absoluta sin baseurl', (siteRoot) => {
  write(siteRoot, 'assets/site.css', '');
  write(siteRoot, 'index.html', '<link rel="stylesheet" href="/assets/site.css">');
}, 1, 'omite baseurl');

runCase('enlace fuera de _site', (siteRoot) => {
  write(dirname(siteRoot), 'fuera.html', 'existe fuera del build');
  write(siteRoot, 'index.html', '<a href="../fuera.html">Fuera</a>');
}, 1, 'sale de _site');

runCase('URI mal codificada', (siteRoot) => {
  write(siteRoot, 'index.html', '<a href="%ZZ">Rota</a>');
}, 1, 'URL mal codificada');

runCase('URL JavaScript', (siteRoot) => {
  write(siteRoot, 'index.html', '<a href="javascript:alert(1)">Insegura</a>');
}, 1, 'URL insegura');

runCase('legado publicado', (siteRoot) => {
  write(siteRoot, 'legacy/simuladores-alumbrado/simulador-alumbrado-3.html', 'No publicable');
}, 1, 'archivo excluido publicado: legacy');

runCase('front matter sin procesar', (siteRoot) => {
  write(siteRoot, 'curso/modulo-01/index.html', '---\nlayout: modulo\nmodulo: modulo-01\n---\n<section></section>');
}, 1, 'front matter visible');

if (failures.length > 0) {
  console.error(`Pruebas validate-build: ${failures.length} fallo(s)`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log('Pruebas validate-build: OK (9 casos)');

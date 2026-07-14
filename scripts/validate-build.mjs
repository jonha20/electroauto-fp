import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFlatSequence } from './lib/yaml-lite.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const siteRoot = resolve(root, process.argv[2] ?? '_site');
const issues = [];
const config = readFileSync(join(root, '_config.yml'), 'utf8');
const modules = loadFlatSequence(join(root, '_data', 'modulos.yml'));
const baseurl = config.match(/^baseurl:\s*["']?([^"'\s]+)["']?\s*$/m)?.[1].replace(/\/$/, '') ?? '';
const forbidden = [
  'templates', 'prompts', 'scripts', 'docs', 'legacy', 'AGENTS.md', 'CHANGELOG.md', 'DECISIONES_PENDIENTES.md',
  'curso/modulo-01/presentacion1.html', 'curso/modulo-02/presentacion1.html',
  'curso/modulo-02/material-extra.html', 'curso/modulo-06/presentacion.html',
];

function listFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = join(directory, entry.name);
    return entry.isDirectory() ? listFiles(fullPath) : [fullPath];
  });
}

function isInsideSite(target) {
  const localPath = relative(siteRoot, target);
  return localPath === '' || (!localPath.startsWith(`..${sep}`) && localPath !== '..' && !isAbsolute(localPath));
}

if (!existsSync(siteRoot)) {
  console.error(`Build: falta ${relative(root, siteRoot) || siteRoot}`);
  process.exit(1);
}

forbidden.forEach((localPath) => {
  if (existsSync(join(siteRoot, localPath))) issues.push(`archivo excluido publicado: ${localPath}`);
});

const expectedPages = [
  'index.html',
  '404.html',
  join('curso', 'index.html'),
  join('diagnostico-conversacional', 'index.html'),
  join('simuladores', 'alumbrado', 'index.html'),
  ...modules
    .filter((module) => module.publicar && module.ruta_publica)
    .map((module) => join('curso', module.slug, 'index.html')),
];
expectedPages.forEach((localPath) => {
  if (!existsSync(join(siteRoot, localPath))) issues.push(`ruta pública ausente: ${localPath.replaceAll('\\', '/')}`);
});

listFiles(siteRoot).filter((filePath) => extname(filePath) === '.html').forEach((filePath) => {
  const content = readFileSync(filePath, 'utf8');
  if (/{[{%][\s\S]*?[}%]}/.test(content)) issues.push(`${relative(siteRoot, filePath)}: Liquid sin procesar`);
  if (/^---\r?\n/.test(content)) issues.push(`${relative(siteRoot, filePath)}: front matter visible (Jekyll no lo procesó)`);
  for (const match of content.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)) {
    const value = match[1].trim();
    if (/^javascript:/i.test(value)) {
      issues.push(`${relative(siteRoot, filePath)}: URL insegura ${value}`);
      continue;
    }
    if (!value || value.startsWith('#') || /^(?:https?:|\/\/|mailto:|tel:|data:)/i.test(value)) continue;
    let cleanPath = '';
    try {
      cleanPath = decodeURIComponent(value.split('#')[0].split('?')[0]);
    } catch {
      issues.push(`${relative(siteRoot, filePath)}: URL mal codificada ${value}`);
      continue;
    }
    if (!cleanPath) continue;
    if (cleanPath.startsWith('/') && baseurl && cleanPath !== baseurl && !cleanPath.startsWith(`${baseurl}/`)) {
      issues.push(`${relative(siteRoot, filePath)}: ruta absoluta omite baseurl ${value}`);
      continue;
    }
    const pathWithoutBaseurl = baseurl && cleanPath === baseurl
      ? '/'
      : baseurl && cleanPath.startsWith(`${baseurl}/`)
        ? cleanPath.slice(baseurl.length)
        : cleanPath;
    const target = pathWithoutBaseurl.startsWith('/')
      ? join(siteRoot, pathWithoutBaseurl.replace(/^\/+/, ''))
      : resolve(dirname(filePath), pathWithoutBaseurl);
    if (!isInsideSite(target)) {
      issues.push(`${relative(siteRoot, filePath)}: enlace sale de _site ${value}`);
      continue;
    }
    const valid = existsSync(target) && (!statSync(target).isDirectory() || existsSync(join(target, 'index.html')));
    if (!valid) issues.push(`${relative(siteRoot, filePath)}: enlace roto ${value}`);
  }
});

if (issues.length > 0) {
  console.error(`Build: ${issues.length} fallo(s)`);
  issues.forEach((issue) => console.error(`- ${issue}`));
  process.exit(1);
}

console.log('Build: OK');

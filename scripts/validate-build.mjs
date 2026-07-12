import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const siteRoot = resolve(root, process.argv[2] ?? '_site');
const issues = [];
const config = readFileSync(join(root, '_config.yml'), 'utf8');
const baseurl = config.match(/^baseurl:\s*["']?([^"'\s]+)["']?\s*$/m)?.[1].replace(/\/$/, '') ?? '';
const forbidden = [
  'templates', 'prompts', 'scripts', 'docs', 'AGENTS.md', 'CHANGELOG.md', 'DECISIONES_PENDIENTES.md',
  'curso/modulo-01/presentacion1.html', 'curso/modulo-02/presentacion1.html',
  'curso/modulo-02/material-extra.html', 'curso/modulo-06/presentacion.html',
  'simulador-alumbrado-3.html', 'simulador-alumbrado-3.original.html',
];

function listFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = join(directory, entry.name);
    return entry.isDirectory() ? listFiles(fullPath) : [fullPath];
  });
}

if (!existsSync(siteRoot)) {
  console.error(`Build: falta ${relative(root, siteRoot) || siteRoot}`);
  process.exit(1);
}

forbidden.forEach((localPath) => {
  if (existsSync(join(siteRoot, localPath))) issues.push(`archivo excluido publicado: ${localPath}`);
});

listFiles(siteRoot).filter((filePath) => extname(filePath) === '.html').forEach((filePath) => {
  const content = readFileSync(filePath, 'utf8');
  if (/{[{%][\s\S]*?[}%]}/.test(content)) issues.push(`${relative(siteRoot, filePath)}: Liquid sin procesar`);
  for (const match of content.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)) {
    const value = match[1].trim();
    if (!value || value.startsWith('#') || /^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(value)) continue;
    const cleanPath = decodeURIComponent(value.split('#')[0].split('?')[0]);
    if (!cleanPath) continue;
    const pathWithoutBaseurl = baseurl && cleanPath.startsWith(`${baseurl}/`)
      ? cleanPath.slice(baseurl.length)
      : cleanPath;
    const target = pathWithoutBaseurl.startsWith('/')
      ? join(siteRoot, pathWithoutBaseurl.replace(/^\/+/, ''))
      : resolve(dirname(filePath), pathWithoutBaseurl);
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

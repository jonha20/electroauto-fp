import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFlatSequence } from './lib/yaml-lite.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const dataPath = join(root, '_data', 'modulos.yml');
const modules = loadFlatSequence(dataPath);
const coursePath = join(root, 'curso');
const folders = readdirSync(coursePath, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && /^modulo-\d+$/.test(entry.name))
  .map((entry) => entry.name)
  .sort();

const physicalModules = folders.map((slug) => {
  const folder = join(coursePath, slug);
  const files = readdirSync(folder).filter((name) => statSync(join(folder, name)).isFile()).sort();
  const presentations = files.filter((name) => /^presentacion(?:-\d+)?\.html$/.test(name));
  return {
    slug,
    index: files.includes('index.html'),
    presentaciones: presentations,
    antiguas: files.filter((name) => /^presentacion1\.html$/.test(name)),
    material_extra: files.includes('material-extra.html'),
    cuestionarios: files.filter((name) => /^qui(?:z|zz)\.html$/.test(name)),
  };
});

const legacySimulatorPath = join(root, 'legacy', 'simuladores-alumbrado');
const simulators = [
  ...readdirSync(root)
    .filter((name) => /^simulador.*\.html$/i.test(name))
    .map((name) => join(root, name)),
  ...(existsSync(legacySimulatorPath)
    ? readdirSync(legacySimulatorPath)
      .filter((name) => /^simulador.*\.html$/i.test(name))
      .map((name) => join(legacySimulatorPath, name))
    : []),
].map((filePath) => ({
  archivo: relative(root, filePath).replaceAll('\\', '/'),
  bytes: statSync(filePath).size,
  legado: filePath.startsWith(legacySimulatorPath),
}));

const output = {
  generado_desde: relative(root, dataPath).replaceAll('\\', '/'),
  modulos_declarados: modules,
  modulos_fisicos: physicalModules,
  simuladores: simulators,
  carpetas_sin_declarar: folders.filter((slug) => !modules.some((module) => module.slug === slug)),
  declaraciones_sin_carpeta: modules
    .filter((module) => module.slug && !existsSync(join(coursePath, module.slug)))
    .map((module) => module.slug),
};

process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);

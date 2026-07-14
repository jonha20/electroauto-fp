import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, extname, join, normalize, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFlatSequence } from './lib/yaml-lite.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const issues = [];
const requiredFields = [
  'num', 'orden', 'slug', 'nombre', 'descripcion', 'disponible', 'publicar', 'plantilla', 'ruta_publica',
  'presentacion', 'presentacion_tipo', 'diapositivas', 'presentacion_secciones',
  'presentacion_partes', 'presentacion_rutas', 'presentacion_diapositivas',
  'material_extra', 'material_extra_ruta', 'cuestionario', 'cuestionario_ruta',
  'simulador', 'simulador_ruta',
];
const allowedTemplates = new Set(['legacy', 'modulo', 'no-publicar']);
const requiredLegacySimulators = new Map([
  ['legacy/simuladores-alumbrado/simulador-alumbrado-3.html', '0d81912df0d000603de27c729480c6ec278d25f1cb6565fb7d35361e78780838'],
  ['legacy/simuladores-alumbrado/simulador-alumbrado-3.original.html', '6b4b4b0288a7368945ef8a3ff12f18e8588e291d3399e4ffcfa220b8fe451b9b'],
]);

function addIssue(message) {
  issues.push(message);
}

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .toLowerCase();
}

function listFiles(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = join(directory, entry.name);
    return entry.isDirectory() ? listFiles(fullPath) : [fullPath];
  });
}

function parseExcludePaths() {
  const configPath = join(root, '_config.yml');
  if (!existsSync(configPath)) {
    addIssue('Falta _config.yml; publicación Jekyll no definida');
    return [];
  }

  const excludes = [];
  let inExclude = false;
  readFileSync(configPath, 'utf8').split(/\r?\n/).forEach((line) => {
    if (/^exclude:\s*$/.test(line)) {
      inExclude = true;
      return;
    }
    if (inExclude && /^\s+-\s+/.test(line)) {
      excludes.push(line.replace(/^\s+-\s+/, '').replace(/^['"]|['"]$/g, '').replaceAll('/', sep));
      return;
    }
    if (inExclude && /^\S/.test(line)) inExclude = false;
  });
  return excludes;
}

function isExcluded(filePath, excludePaths) {
  const localPath = relative(root, filePath);
  return excludePaths.some((excluded) => localPath === excluded || localPath.startsWith(`${excluded}${sep}`));
}

function countPresentationUnits(content, type) {
  if (type === 'documento') return (content.match(/<section\b[^>]*class=["'][^"']*\bsection-card\b/gi) ?? []).length;
  const slideIds = content.match(/id=["']slide-\d+["']/g)?.length ?? 0;
  if (slideIds > 0) return slideIds;
  return content.match(/class=["'][^"']*\bslide\b[^"']*["']/g)?.length ?? 0;
}

function validateModule(module, indexes) {
  requiredFields.forEach((field) => {
    if (!Object.hasOwn(module, field)) addIssue(`${module.slug ?? module.num ?? 'Módulo desconocido'}: falta campo ${field}`);
  });
  if (!module.slug) return;
  if (!allowedTemplates.has(module.plantilla)) addIssue(`${module.slug}: plantilla desconocida "${module.plantilla}"`);
  if (module.publicar && module.plantilla === 'no-publicar') addIssue(`${module.slug}: plantilla no-publicar contradice publicar=true`);
  if (!module.publicar && module.plantilla !== 'no-publicar') addIssue(`${module.slug}: publicar=false requiere plantilla no-publicar`);

  const num = String(module.num ?? '');
  if (indexes.nums.has(num)) addIssue(`${module.slug}: número duplicado ${num}`);
  indexes.nums.add(num);
  if (indexes.slugs.has(module.slug)) addIssue(`${module.slug}: slug duplicado`);
  indexes.slugs.add(module.slug);
  if (indexes.orders.has(module.orden)) addIssue(`${module.slug}: orden duplicado ${module.orden}`);
  indexes.orders.add(module.orden);
  if (module.disponible && !module.publicar) addIssue(`${module.slug}: disponible no puede tener publicar=false`);
  if (module.titulo_destacado && !module.nombre.includes(module.titulo_destacado)) {
    addIssue(`${module.slug}: titulo_destacado no forma parte del nombre canónico`);
  }

  const modulePath = join(root, 'curso', module.slug);
  const indexPath = join(modulePath, 'index.html');
  if (!existsSync(modulePath)) {
    if (module.publicar) addIssue(`${module.slug}: carpeta publicable no existe`);
    return;
  }
  if (!existsSync(indexPath)) addIssue(`${module.slug}: falta index.html`);

  if (existsSync(indexPath)) {
    const content = readFileSync(indexPath, 'utf8');
    if (module.plantilla === 'modulo') {
      if (!existsSync(join(root, '_layouts', 'modulo.html'))) addIssue('Falta _layouts/modulo.html');
      const frontMatter = content.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
      if (!/^layout:\s*modulo\s*$/m.test(frontMatter) || !new RegExp(`^modulo:\\s*["']?${module.slug}["']?\\s*$`, 'm').test(frontMatter)) {
        addIssue(`${module.slug}/index.html: front matter no usa layout modulo y slug canónico`);
      }
      if (/<(?:!DOCTYPE|html|head|body)\b/i.test(content.replace(/^---[\s\S]*?---/, ''))) {
        addIssue(`${module.slug}/index.html: conserva envoltorio HTML pese a usar layout modulo`);
      }
    } else {
      const title = content.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '';
      if (!normalizeText(title).includes(`modulo ${num}`)) addIssue(`${module.slug}/index.html: título no contiene Módulo ${num}`);
      if (module.nombre && !normalizeText(title).includes(normalizeText(module.nombre))) {
        addIssue(`${module.slug}/index.html: título no coincide con nombre canónico "${module.nombre}"`);
      }
    }
    const literalSlides = content.match(/<strong>(\d+)\s+diapositivas(?:\s*·[^<]*)?<\/strong>/i)?.[1];
    if (literalSlides && module.presentacion_tipo === 'diapositivas' && Number(literalSlides) !== module.diapositivas) {
      addIssue(`${module.slug}/index.html: anuncia ${literalSlides} diapositivas; YAML ${module.diapositivas}`);
    }
    if (!module.simulador && /Simulador incluido/i.test(content)) {
      addIssue(`${module.slug}/index.html: anuncia simulador no publicado`);
    }
  }

  if (module.presentacion) {
    if (!Array.isArray(module.presentacion_rutas) || module.presentacion_rutas.length === 0) {
      addIssue(`${module.slug}: presentación disponible sin rutas`);
    } else {
      const counts = Array.isArray(module.presentacion_diapositivas) ? module.presentacion_diapositivas : [];
      module.presentacion_rutas.forEach((resourcePath, index) => {
        const fullPath = join(modulePath, resourcePath);
        if (!existsSync(fullPath)) {
          addIssue(`${module.slug}: presentación declarada no existe: ${resourcePath}`);
          return;
        }
        const actual = countPresentationUnits(readFileSync(fullPath, 'utf8'), module.presentacion_tipo);
        const expected = module.presentacion_tipo === 'documento' ? module.presentacion_secciones : counts[index];
        if (actual !== expected) addIssue(`${module.slug}/${resourcePath}: unidades ${actual}, YAML ${expected}`);
      });
      if (module.presentacion_rutas.length !== module.presentacion_partes) {
        addIssue(`${module.slug}: presentacion_partes no coincide con número de rutas`);
      }
      const total = counts.reduce((sum, count) => sum + Number(count), 0);
      if (module.presentacion_tipo === 'diapositivas' && total !== module.diapositivas) {
        addIssue(`${module.slug}: total de diapositivas ${total}, YAML ${module.diapositivas}`);
      }
    }
  } else if (module.disponible && !module.presentacion) {
    addIssue(`${module.slug}: módulo disponible sin presentación publicada`);
  }

  [
    ['material_extra', 'material_extra_ruta'],
    ['cuestionario', 'cuestionario_ruta'],
    ['simulador', 'simulador_ruta'],
  ].forEach(([flag, pathField]) => {
    if (!module[flag]) return;
    if (!module[pathField]) {
      addIssue(`${module.slug}: ${flag} disponible sin ruta`);
      return;
    }
    if (!existsSync(join(modulePath, module[pathField]))) {
      addIssue(`${module.slug}: ${flag} declarado no existe: ${module[pathField]}`);
    }
  });
}

function validateLabels(excludePaths) {
  listFiles(join(root, 'curso'))
    .filter((filePath) => extname(filePath) === '.html')
    .filter((filePath) => !isExcluded(filePath, excludePaths))
    .forEach((filePath) => {
      const localPath = relative(root, filePath).replaceAll('\\', '/');
      const folderNum = localPath.match(/curso\/modulo-(\d+)\//)?.[1];
      if (!folderNum) return;
      const content = readFileSync(filePath, 'utf8');
      const title = content.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '';
      const titleNum = title.match(/(?:Módulo|Modulo|Tema)\s+0?(\d+)/i)?.[1]?.padStart(2, '0');
      if (titleNum && titleNum !== folderNum) addIssue(`${localPath}: título usa módulo ${titleNum}, carpeta ${folderNum}`);
      for (const match of content.matchAll(/{%\s*include\s+footer\.html\s+current=["']modulo-(\d+)["']\s*%}/g)) {
        if (match[1] !== folderNum) addIssue(`${localPath}: footer usa modulo-${match[1]}, carpeta modulo-${folderNum}`);
      }
    });
}

function validateBasicMarkup(excludePaths) {
  listFiles(root)
    .filter((filePath) => extname(filePath) === '.html')
    .filter((filePath) => !relative(root, filePath).startsWith(`.git${sep}`))
    .filter((filePath) => !isExcluded(filePath, excludePaths))
    .forEach((filePath) => {
      const content = readFileSync(filePath, 'utf8');
      const malformedAttribute = content.match(/<[^>\r\n]+\b[\w:-]+\s*=\s*["'][^"']*["']\s*<[a-z!/]/i);
      if (malformedAttribute) {
        const line = content.slice(0, malformedAttribute.index).split(/\r?\n/).length;
        addIssue(`${relative(root, filePath).replaceAll('\\', '/')}:${line}: etiqueta sin cerrar antes de otra etiqueta`);
      }
    });
}

function validateLinks(excludePaths) {
  listFiles(root)
    .filter((filePath) => extname(filePath) === '.html')
    .filter((filePath) => !relative(root, filePath).startsWith(`.git${sep}`))
    .filter((filePath) => !isExcluded(filePath, excludePaths))
    .filter((filePath) => !relative(root, filePath).startsWith(`_includes${sep}`))
    .filter((filePath) => !relative(root, filePath).startsWith(`_layouts${sep}`))
    .forEach((filePath) => {
      const content = readFileSync(filePath, 'utf8');
      for (const match of content.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)) {
        const value = match[1].trim();
        if (!value || value.startsWith('#') || value.includes('{{') || value.includes('{%')) continue;
        if (/^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(value)) continue;
        const cleanPath = decodeURIComponent(value.split('#')[0].split('?')[0]);
        if (!cleanPath) continue;
        const target = resolve(dirname(filePath), cleanPath);
        const validTarget = existsSync(target) && (!statSync(target).isDirectory() || existsSync(join(target, 'index.html')));
        if (!validTarget) {
          addIssue(`${relative(root, filePath).replaceAll('\\', '/')}: enlace roto ${value}`);
        }
      }
    });
}

function validatePublicationConfig(excludePaths) {
  const requiredExcludes = [
    'templates', 'prompts', 'scripts', 'CHANGELOG.md', 'docs', 'legacy',
    `curso${sep}modulo-01${sep}presentacion1.html`,
    `curso${sep}modulo-02${sep}presentacion1.html`,
    `curso${sep}modulo-02${sep}material-extra.html`,
    `curso${sep}modulo-06${sep}presentacion.html`,
  ];
  requiredExcludes.forEach((requiredPath) => {
    if (!excludePaths.includes(requiredPath)) addIssue(`_config.yml: falta exclusión ${requiredPath.replaceAll('\\', '/')}`);
  });
  if (!existsSync(join(root, '404.html'))) addIssue('Falta 404.html');
  const notFoundPage = existsSync(join(root, '404.html')) ? readFileSync(join(root, '404.html'), 'utf8') : '';
  if (!/href=["']\{\{\s*["']\/assets\/favicon\.svg["']\s*\|\s*relative_url\s*\}\}["']/i.test(notFoundPage)) {
    addIssue('404.html: favicon no usa relative_url');
  }
  const moduleLayoutPath = join(root, '_layouts', 'modulo.html');
  const moduleLayout = existsSync(moduleLayoutPath) ? readFileSync(moduleLayoutPath, 'utf8') : '';
  if (!/href=["']\{\{\s*["']\/assets\/favicon\.svg["']\s*\|\s*relative_url\s*\}\}["']/i.test(moduleLayout)) {
    addIssue('_layouts/modulo.html: favicon no usa relative_url');
  }

  listFiles(root)
    .filter((filePath) => extname(filePath) === '.html')
    .filter((filePath) => !relative(root, filePath).startsWith(`.git${sep}`))
    .filter((filePath) => !isExcluded(filePath, excludePaths))
    .filter((filePath) => !relative(root, filePath).startsWith(`_includes${sep}`))
    .filter((filePath) => !relative(root, filePath).startsWith(`_layouts${sep}`))
    .forEach((filePath) => {
      const content = readFileSync(filePath, 'utf8');
      const usesModuleLayout = /^---\r?\n[\s\S]*?^layout:\s*modulo\s*$[\s\S]*?^---/m.test(content);
      if (!usesModuleLayout && !/<link\b[^>]*\brel=["']icon["'][^>]*>/i.test(content)) {
        addIssue(`${relative(root, filePath).replaceAll('\\', '/')}: falta favicon`);
      }
      if ((content.includes('{{') || content.includes('{%')) && !content.startsWith('---')) {
        addIssue(`${relative(root, filePath).replaceAll('\\', '/')}: Liquid publicable sin front matter`);
      }
    });
}

function validateDiagnosticoConversacional() {
  const dataPath = join(root, '_data', 'herramientas.yml');
  if (!existsSync(dataPath)) {
    addIssue('Falta _data/herramientas.yml');
    return;
  }

  let tools = [];
  try {
    tools = loadFlatSequence(dataPath);
  } catch (error) {
    addIssue(`_data/herramientas.yml: ${error.message}`);
    return;
  }

  const tool = tools.find((entry) => entry.id === 'diagnostico_conversacional');
  if (!tool) {
    addIssue('_data/herramientas.yml: falta entrada diagnostico_conversacional');
    return;
  }

  ['nombre', 'url', 'disponible'].forEach((field) => {
    if (!Object.hasOwn(tool, field)) addIssue(`_data/herramientas.yml: falta campo ${field}`);
  });

  if (tool.disponible) {
    if (typeof tool.url !== 'string' || !/^https:\/\//.test(tool.url)) {
      addIssue('_data/herramientas.yml: disponible=true requiere una url https:// válida');
    }
  } else if (tool.url) {
    addIssue('_data/herramientas.yml: disponible=false requiere url vacía (sin URL inventada)');
  }
  if (tool.url === '#') addIssue('_data/herramientas.yml: url no puede ser "#"');

  const pagePath = join(root, 'diagnostico-conversacional', 'index.html');
  if (!existsSync(pagePath)) {
    addIssue('Falta diagnostico-conversacional/index.html');
    return;
  }
  const content = readFileSync(pagePath, 'utf8');

  if (/<iframe\b/i.test(content)) addIssue('diagnostico-conversacional/index.html: contiene iframe');
  if (/api\.openai\.com|OPENAI_API_KEY|sk-[A-Za-z0-9]{20,}/i.test(content)) {
    addIssue('diagnostico-conversacional/index.html: referencia a API o credencial de OpenAI');
  }
  if (!/aviso-educativo/.test(content)) {
    addIssue('diagnostico-conversacional/index.html: falta el aviso educativo');
  }
  if (!/target=["']_blank["']/.test(content) || !/rel=["']noopener noreferrer["']/.test(content)) {
    addIssue('diagnostico-conversacional/index.html: falta target="_blank" y rel="noopener noreferrer" en el enlace externo');
  }
  if (/href=["']#["']/.test(content)) {
    addIssue('diagnostico-conversacional/index.html: contiene un enlace roto "#"');
  }
  if (!/href=["']\{\{\s*herramienta\.url\s*\}\}["']/.test(content)) {
    addIssue('diagnostico-conversacional/index.html: el botón externo no referencia herramienta.url desde la configuración centralizada');
  }
  if (!/\bdisabled\b/.test(content)) {
    addIssue('diagnostico-conversacional/index.html: falta el estado desactivado del botón cuando no hay URL configurada');
  }
  if (/^---\r?\n[\s\S]*?^layout:\s*modulo\s*$/m.test(content)) {
    addIssue('diagnostico-conversacional/index.html: no debe usar el layout de módulo curricular');
  }
  if (/MÓDULO\s+\d+/i.test(content)) {
    addIssue('diagnostico-conversacional/index.html: no debe presentarse con numeración de módulo curricular');
  }

  const homepage = readFileSync(join(root, 'index.html'), 'utf8');
  if (!/href=["']diagnostico-conversacional\//.test(homepage)) {
    addIssue('index.html: falta acceso al Diagnóstico conversacional');
  }

  const courseIndex = readFileSync(join(root, 'curso', 'index.html'), 'utf8');
  if (!/href=["']\.\.\/diagnostico-conversacional\//.test(courseIndex)) {
    addIssue('curso/index.html: falta acceso al Diagnóstico conversacional');
  }
}

function validateLegacySimulators() {
  requiredLegacySimulators.forEach((expectedHash, localPath) => {
    const filePath = join(root, ...localPath.split('/'));
    if (!existsSync(filePath)) {
      addIssue(`Falta simulador legado preservado: ${localPath}`);
      return;
    }
    const actualHash = createHash('sha256').update(readFileSync(filePath)).digest('hex');
    if (actualHash !== expectedHash) addIssue(`${localPath}: contenido legado modificado`);
  });

  const publishedPath = join(root, 'simuladores', 'alumbrado', 'index.html');
  const expectedPublishedHash = requiredLegacySimulators.get('legacy/simuladores-alumbrado/simulador-alumbrado-3.html');
  if (!existsSync(publishedPath)) {
    addIssue('Falta la copia pública del simulador de alumbrado: simuladores/alumbrado/index.html');
  } else {
    const publishedHash = createHash('sha256').update(readFileSync(publishedPath)).digest('hex');
    if (publishedHash !== expectedPublishedHash) {
      addIssue('simuladores/alumbrado/index.html: difiere de la versión legada autorizada (simulador-alumbrado-3.html)');
    }
  }

  const homepage = readFileSync(join(root, 'index.html'), 'utf8');
  if (!/href=["']simuladores\/alumbrado\//.test(homepage)) {
    addIssue('index.html: falta el enlace al simulador de alumbrado publicado');
  }
}

function extractModuleCards(content, markerPattern) {
  const markers = [...content.matchAll(markerPattern)];
  return markers.map((marker, index) => {
    const start = marker.index ?? 0;
    const end = markers[index + 1]?.index ?? content.length;
    const block = content.slice(start, end);
    const heading = block.match(/<h3>([\s\S]*?)<\/h3>/i)?.[1].replace(/<[^>]+>/g, ' ').trim() ?? '';
    return { num: marker[1].padStart(2, '0'), heading, block };
  });
}

function validateLandingPages(modules) {
  const publicModules = modules.filter((module) => module.publicar);
  const configurations = [
    ['index.html', /<span class="modulo-num">MÓDULO\s+(\d+)<\/span>/g],
    ['curso/index.html', /<div class="modulo-num-col">(\d+)<\/div>/g],
  ];

  configurations.forEach(([localPath, markerPattern]) => {
    const content = readFileSync(join(root, localPath), 'utf8');
    const cards = extractModuleCards(content, markerPattern);
    const cardNumbers = new Set(cards.map((card) => card.num));

    publicModules.forEach((module) => {
      const card = cards.find((candidate) => candidate.num === module.num);
      if (!card) {
        addIssue(`${localPath}: falta tarjeta de ${module.slug}`);
        return;
      }
      if (normalizeText(card.heading) !== normalizeText(module.nombre)) {
        addIssue(`${localPath}: ${module.slug} muestra "${card.heading}"; YAML "${module.nombre}"`);
      }
      const linksModule = content.includes(`href="${localPath === 'index.html' ? 'curso/' : ''}${module.slug}/index.html"`);
      if (module.disponible && !linksModule) addIssue(`${localPath}: ${module.slug} disponible sin enlace`);
      if (!module.disponible && linksModule) addIssue(`${localPath}: ${module.slug} no disponible tiene enlace`);
    });

    cards.forEach((card) => {
      if (!publicModules.some((module) => module.num === card.num)) addIssue(`${localPath}: tarjeta no publicable Módulo ${card.num}`);
    });
    if (cardNumbers.size !== cards.length) addIssue(`${localPath}: números de tarjeta duplicados`);
  });
}

let modules = [];
try {
  modules = loadFlatSequence(join(root, '_data', 'modulos.yml'));
} catch (error) {
  addIssue(`_data/modulos.yml: ${error.message}`);
}

const indexes = { nums: new Set(), slugs: new Set(), orders: new Set() };
modules.forEach((module) => validateModule(module, indexes));

const physicalSlugs = readdirSync(join(root, 'curso'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && /^modulo-\d+$/.test(entry.name))
  .map((entry) => entry.name);
physicalSlugs.forEach((slug) => {
  if (!indexes.slugs.has(slug)) addIssue(`${slug}: carpeta física no declarada en YAML`);
});

const excludePaths = parseExcludePaths();
validateLabels(excludePaths);
validateBasicMarkup(excludePaths);
validateLandingPages(modules);
validateLinks(excludePaths);
validatePublicationConfig(excludePaths);
validateLegacySimulators();
validateDiagnosticoConversacional();

if (issues.length > 0) {
  console.error(`Validación fuente: ${issues.length} fallo(s)`);
  issues.forEach((issue) => console.error(`- ${issue}`));
  process.exit(1);
}

console.log(`Validación fuente: OK (${modules.length} módulos)`);

import { readFileSync } from 'node:fs';

function parseScalar(rawValue) {
  const value = rawValue.trim();

  if (value === '' || value === 'null' || value === '~') return null;
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (/^-?\d+(?:\.\d+)?$/.test(value)) return Number(value);
  if ((value.startsWith('"') && value.endsWith('"')) || value.startsWith('[')) {
    return JSON.parse(value);
  }

  return value;
}

function assignProperty(record, source, lineNumber) {
  const match = source.match(/^([a-zA-Z_][\w-]*):(?:\s*(.*))?$/);
  if (!match) throw new Error(`YAML no compatible en línea ${lineNumber}: ${source}`);

  const [, key, rawValue = ''] = match;
  if (Object.hasOwn(record, key)) throw new Error(`Clave duplicada "${key}" en línea ${lineNumber}`);
  record[key] = parseScalar(rawValue);
}

export function parseFlatSequence(source) {
  const records = [];
  let currentRecord = null;

  source.split(/\r?\n/).forEach((line, index) => {
    const lineNumber = index + 1;
    if (/^\s*(?:#.*)?$/.test(line)) return;

    const itemMatch = line.match(/^-\s+(.*)$/);
    if (itemMatch) {
      currentRecord = {};
      records.push(currentRecord);
      assignProperty(currentRecord, itemMatch[1], lineNumber);
      return;
    }

    const propertyMatch = line.match(/^\s{2}([^\s].*)$/);
    if (!currentRecord || !propertyMatch) {
      throw new Error(`YAML debe ser lista de mapas planos; línea ${lineNumber}: ${line}`);
    }
    assignProperty(currentRecord, propertyMatch[1], lineNumber);
  });

  return records;
}

export function loadFlatSequence(filePath) {
  return parseFlatSequence(readFileSync(filePath, 'utf8'));
}

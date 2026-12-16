import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { RESOURCE } from './config.js';

const DATA_FILE = path.join(import.meta.dirname, '..', 'data', `${RESOURCE}.json`);

export async function createFileIfMissing() {
  try {
    await access(DATA_FILE);
  } catch {
    await mkdir(path.dirname(DATA_FILE), { recursive: true });
    await writeAll([]);
  }
}

export async function readAll() {
  await createFileIfMissing();
  const text = await readFile(DATA_FILE, 'utf8');
  return JSON.parse(text);
}

export async function writeAll(records) {
  await writeFile(DATA_FILE, `${JSON.stringify(records, null, 2)}\n`);
}

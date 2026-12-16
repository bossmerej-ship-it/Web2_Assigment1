import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { RESOURCE } from './config.js';

const DATA_FILE = path.join(import.meta.dirname, '..', 'data', `${RESOURCE}.json`);

let lastOperation = Promise.resolve();

// Runs file operations one after another, so that two simultaneous requests
// cannot overwrite each other's changes or read a half-written file.
function enqueue(operation) {
  const result = lastOperation.then(operation);
  lastOperation = result.catch(() => {});
  return result;
}

async function createFileIfMissing() {
  await mkdir(path.dirname(DATA_FILE), { recursive: true });
  try {
    // The "wx" flag makes writeFile fail if the file already exists.
    await writeFile(DATA_FILE, '[]\n', { flag: 'wx' });
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
}

async function readRecords() {
  await createFileIfMissing();
  return JSON.parse(await readFile(DATA_FILE, 'utf8'));
}

async function writeRecords(records) {
  await writeFile(DATA_FILE, `${JSON.stringify(records, null, 2)}\n`);
}

export function initStorage() {
  return enqueue(createFileIfMissing);
}

export function readAll() {
  return enqueue(readRecords);
}

// Reads all records, lets change(records) modify the array, then saves it.
// Nothing is saved if change() throws. Returns whatever change() returns.
export function updateAll(change) {
  return enqueue(async () => {
    const records = await readRecords();
    const result = change(records);
    await writeRecords(records);
    return result;
  });
}

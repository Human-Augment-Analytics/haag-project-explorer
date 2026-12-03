// Checks every content/*.json page against content/blocks.schema.json so that
// a block the renderer does not know (or a missing field) fails the build
// instead of rendering an empty section.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageContentErrors } from '../lib/content-schema.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contentDir = path.join(root, 'content');

let failures = 0;
const pages = fs
  .readdirSync(contentDir)
  .filter((name) => name.endsWith('.json') && name !== 'blocks.schema.json');

for (const name of pages) {
  const file = path.join(contentDir, name);
  let data;
  try {
    data = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    console.error(`✗ content/${name} is not valid JSON: ${error.message}`);
    failures += 1;
    continue;
  }
  const errors = pageContentErrors(data, name.replace(/\.json$/, ''));
  if (errors.length) {
    failures += 1;
    for (const { path: errPath, message } of errors) {
      console.error(`✗ content/${name}${errPath} ${message}`);
    }
  }
}

if (failures) {
  process.exitCode = 1;
} else {
  console.log(`✓ ${pages.length} content page(s) match content/blocks.schema.json.`);
}

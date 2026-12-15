import { mkdir, copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const output = resolve(root, 'www');

await mkdir(output, { recursive: true });

for (const file of ['index.html', 'categories.json', 'report-rules.json']) {
  await copyFile(resolve(root, file), resolve(output, file));
}

console.log('KOTOBA web files copied to www/.');

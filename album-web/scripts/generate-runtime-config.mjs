import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDir = fileURLToPath(new URL('..', import.meta.url));
const target = resolve(projectDir, 'public/runtime-config.js');
const apiUrl = process.env.API_URL || 'http://localhost:3000/api';

await mkdir(dirname(target), { recursive: true });
await writeFile(
  target,
  `window.__APP_CONFIG__ = ${JSON.stringify({ apiUrl })};\n`,
  'utf8',
);

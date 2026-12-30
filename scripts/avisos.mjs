// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

// Põe o aviso de direitos autorais na primeira linha de cada arquivo de código.
// Com --conferir, não muda nada: falha e lista o que está sem aviso.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const NOTICE = '© 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.';

const COMMENT_BY_EXTENSION = {
  '.ts': `// ${NOTICE}`,
  '.tsx': `// ${NOTICE}`,
  '.js': `// ${NOTICE}`,
  '.mjs': `// ${NOTICE}`,
  '.css': `/* ${NOTICE} */`,
  '.sql': `-- ${NOTICE}`,
};

const IGNORED_FOLDERS = new Set([
  'node_modules',
  'dist',
  'dist-ssr',
  'coverage',
  'test-results',
  'playwright-report',
]);

const root = fileURLToPath(new URL('..', import.meta.url));

async function* codeFiles(folder) {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || IGNORED_FOLDERS.has(entry.name)) continue;
    const path = join(folder, entry.name);
    if (entry.isDirectory()) yield* codeFiles(path);
    else if (extname(entry.name) in COMMENT_BY_EXTENSION) yield path;
  }
}

const onlyCheck = process.argv.includes('--conferir');
const missing = [];

for await (const path of codeFiles(root)) {
  const comment = COMMENT_BY_EXTENSION[extname(path)];
  const content = await readFile(path, 'utf8');
  if (content.startsWith(comment)) continue;
  missing.push(relative(root, path));
  if (!onlyCheck) await writeFile(path, `${comment}\n\n${content}`);
}

if (missing.length === 0) {
  console.log('Avisos de direitos autorais: todos no lugar.');
} else if (onlyCheck) {
  console.error(`Sem o aviso de direitos autorais:\n  ${missing.join('\n  ')}`);
  console.error('Rode "npm run avisos" para colocar.');
  process.exitCode = 1;
} else {
  console.log(`Aviso colocado em:\n  ${missing.join('\n  ')}`);
}

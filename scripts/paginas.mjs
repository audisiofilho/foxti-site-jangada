// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

// Depois da build, cria um arquivo para cada endereço do site. O GitHub Pages só entrega arquivo:
// sem isto, abrir /pagamento direto pelo link daria erro 404.
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import pages from '../src/pages.json' with { type: 'json' };

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const template = await readFile(join(dist, 'index.html'), 'utf8');
const [home] = pages;
/** O endereço no ar, que o WhatsApp e os buscadores leem. É o mesmo que está em index.html. */
const PUBLIC_URL = 'https://audisiofilho.github.io/foxti-site-jangada/';

const escapeHtml = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;');

function render({ path, title, description }) {
  return template
    .replaceAll(escapeHtml(home.title), escapeHtml(title))
    .replaceAll(escapeHtml(home.description), escapeHtml(description))
    .replaceAll(`"${PUBLIC_URL}"`, `"${new URL(path.slice(1), PUBLIC_URL)}"`);
}

async function save(file, html) {
  const target = join(dist, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html);
}

if (!template.includes(home.title) || !template.includes(home.description)) {
  throw new Error('O título e a descrição de index.html precisam ser os da primeira página.');
}

for (const page of pages.slice(1)) await save(join(page.path, 'index.html'), render(page));
// Endereço que não existe também abre o aplicativo, que mostra a página de erro dele.
await save('404.html', render({ ...home, title: 'Página não encontrada' }));

/** Tudo o que a portaria precisa para reabrir sem internet. */
async function filesToKeep() {
  const entries = await readdir(dist, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dist, join(entry.parentPath, entry.name)).split(sep).join('/'))
    .filter((file) => !/^(404\.html|sw\.js|compartilhar\.png)$/.test(file))
    .sort();
}

async function saveServiceWorker() {
  const files = await filesToKeep();
  const hash = createHash('sha256');
  for (const file of files) hash.update(file).update(await readFile(join(dist, file)));
  const base = template.match(/href="([^"]*)favicon\.svg"/)[1];
  const urls = files.map((file) => base + file.replace(/(^|\/)index\.html$/, '$1'));
  const model = await readFile(new URL('service-worker.js', import.meta.url), 'utf8');
  const worker = model
    .replace('__VERSION__', hash.digest('hex').slice(0, 16))
    .replace("['__FILES__']", JSON.stringify(urls));
  await writeFile(join(dist, 'sw.js'), worker);
}

await saveServiceWorker();
console.log(`Páginas prontas: ${pages.length} endereços e a 404.`);

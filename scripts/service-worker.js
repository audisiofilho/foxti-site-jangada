// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

// Modelo do service worker. scripts/paginas.mjs troca VERSION e FILES e grava dist/sw.js.
const VERSION = '__VERSION__';
const FILES = ['__FILES__'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(names.filter((name) => name !== VERSION).map((name) => caches.delete(name))),
      )
      .then(() => self.clients.claim()),
  );
});

/** Página: tenta a internet primeiro, para não prender ninguém em versão velha. */
async function answerPage(request) {
  try {
    return await fetch(request);
  } catch {
    const { pathname } = new URL(request.url);
    const cache = await caches.open(VERSION);
    const saved = await cache.match(pathname.endsWith('/') ? pathname : `${pathname}/`);
    return saved ?? (await cache.match(self.registration.scope)) ?? Response.error();
  }
}

/** Arquivo com código no nome nunca muda: o que está guardado serve. */
async function answerFile(request) {
  return (await caches.match(request)) ?? fetch(request);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const isOurs = new URL(request.url).origin === self.location.origin;
  if (request.method !== 'GET' || !isOurs) return;
  event.respondWith(request.mode === 'navigate' ? answerPage(request) : answerFile(request));
});

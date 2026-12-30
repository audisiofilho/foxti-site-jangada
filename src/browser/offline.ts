// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

/** Guarda as páginas no aparelho, para a portaria abrir mesmo sem internet. */
export function keepPagesOffline(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
      // Sem o service worker, a página só deixa de reabrir sem internet.
    });
  });
}

export function watchConnection(listener: () => void): () => void {
  window.addEventListener('online', listener);
  window.addEventListener('offline', listener);
  return () => {
    window.removeEventListener('online', listener);
    window.removeEventListener('offline', listener);
  };
}

export const isOnline = () => navigator.onLine;

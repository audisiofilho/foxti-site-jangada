// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { RECORDS_VERSION, type Records, type RecordsStore } from '../box-office/records';

const STORAGE_KEY = 'noite-da-jangada';

function isRecords(value: unknown): value is Records {
  return (
    typeof value === 'object' &&
    value !== null &&
    'version' in value &&
    value.version === RECORDS_VERSION
  );
}

/** Guarda no localStorage. Sem espaço ou em janela que não deixa gravar, segue só na memória. */
export const localRecords: RecordsStore = {
  load() {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      return isRecords(saved) ? saved : null;
    } catch {
      return null;
    }
  },
  save(records) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // A demonstração continua inteira nesta aba; só não sobrevive ao fechar.
    }
  },
  onChange(listener) {
    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE_KEY) listener();
    });
  },
};

// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

/** Entrega um arquivo feito na hora, sem passar por servidor. */
export function saveFile(name: string, type: string, content: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  // O navegador precisa de um instante para começar a ler antes de o endereço sumir.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

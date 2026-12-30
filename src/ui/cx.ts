// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

export const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(' ');

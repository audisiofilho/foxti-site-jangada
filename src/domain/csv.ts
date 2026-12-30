// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

const SEPARATOR = ';';
const LINE_BREAK = '\r\n';
/** Sem esta marca, o Excel troca os acentos. */
const BYTE_ORDER_MARK = '\uFEFF';
/** Começo de fórmula no Excel e no Google Planilhas. */
const FORMULA_START = /^[\s]*[=+\-@]|^[\t\r]/;

/** Um nome como "=HYPERLINK(...)" viraria fórmula na planilha; o apóstrofo o mantém texto. */
function cell(value: string): string {
  const safe = FORMULA_START.test(value) ? `'${value}` : value;
  return /[";\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

export function toCsv(rows: readonly (readonly string[])[]): string {
  return BYTE_ORDER_MARK + rows.map((row) => row.map(cell).join(SEPARATOR) + LINE_BREAK).join('');
}

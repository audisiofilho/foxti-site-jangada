// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

const CPF_LENGTH = 11;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function digitsOf(text: string): string {
  return text.replace(/\D/g, '');
}

function checkDigit(digits: string, length: number): number {
  const total = Array.from(digits.slice(0, length)).reduce(
    (sum, digit, index) => sum + Number(digit) * (length + 1 - index),
    0,
  );
  return ((total * 10) % 11) % 10;
}

export function isCpf(text: string): boolean {
  const digits = digitsOf(text);
  if (digits.length !== CPF_LENGTH || /^(\d)\1+$/.test(digits)) return false;
  return [9, 10].every((length) => checkDigit(digits, length) === Number(digits[length]));
}

export function isEmail(text: string): boolean {
  return EMAIL.test(text.trim());
}

export function isFullName(text: string): boolean {
  return (
    text
      .trim()
      .split(/\s+/)
      .filter((part) => part.length > 1).length >= 2
  );
}

/** Para busca: "Olívia" e "olivia" são a mesma pessoa. */
export function searchable(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

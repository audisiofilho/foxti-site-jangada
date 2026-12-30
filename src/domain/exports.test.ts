// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';
import { instantAt } from './calendar';
import { toIcs } from './calendar-invite';
import { toCsv } from './csv';
import { isCpf, isEmail, isFullName, searchable } from './person';

describe('lista em CSV', () => {
  it('não deixa nome digitado virar fórmula na planilha', () => {
    const csv = toCsv([['=HYPERLINK("x")', '+55', '-1', ' @soma', 'Ana']]);
    expect(csv).toBe(`\uFEFF"'=HYPERLINK(""x"")";'+55;'-1;' @soma;Ana\r\n`);
  });

  it('protege ponto e vírgula, aspas e quebra de linha', () => {
    expect(toCsv([['a;b', 'c"d', 'e\nf']])).toBe('\uFEFF"a;b";"c""d";"e\nf"\r\n');
  });
});

describe('convite para o calendário', () => {
  const ics = toIcs({
    uid: 'ABC@demo',
    title: 'Noite da Jangada',
    place: 'Avenida da Praia, 1000, Fortaleza, CE',
    description:
      'Ingressos na página Meus ingressos, com o código da compra. Leve documento com foto.',
    start: instantAt('2027-04-17', 17),
    end: instantAt('2027-04-17', 26),
    createdAt: 0,
  });

  it('marca das 17h às 2h de Fortaleza', () => {
    expect(ics).toContain('DTSTART:20270417T200000Z\r\n');
    expect(ics).toContain('DTEND:20270418T050000Z\r\n');
  });

  it('protege vírgula e não passa de 75 bytes por linha', () => {
    expect(ics).toContain('LOCATION:Avenida da Praia\\, 1000\\, Fortaleza\\, CE');
    const encoder = new TextEncoder();
    for (const line of ics.split('\r\n')) {
      expect(encoder.encode(line).length).toBeLessThanOrEqual(75);
    }
  });
});

describe('dados da pessoa', () => {
  it('confere os dígitos do CPF', () => {
    expect(isCpf('111.444.777-35')).toBe(true);
    expect(isCpf('111.444.777-36')).toBe(false);
    expect(isCpf('111.111.111-11')).toBe(false);
    expect(isCpf('123')).toBe(false);
  });

  it('pede nome com sobrenome e e-mail completo', () => {
    expect([isFullName('Ana Lima'), isFullName('Ana'), isFullName('  Ana  L ')]).toEqual([
      true,
      false,
      false,
    ]);
    expect([isEmail('ana@exemplo.com'), isEmail('ana@exemplo'), isEmail('ana')]).toEqual([
      true,
      false,
      false,
    ]);
  });

  it('acha o nome com ou sem acento', () => {
    expect(searchable('Olívia Conceição')).toBe('olivia conceicao');
  });
});

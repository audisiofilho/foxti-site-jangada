// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';
import { addBusinessDays, easterOf, isBusinessDay } from './business-days';
import { dayOf, instantAt } from './calendar';

describe('calendário de Fortaleza', () => {
  it('vira o dia à meia-noite de Fortaleza, e não à de Londres', () => {
    expect(dayOf(Date.parse('2027-04-18T02:59:00Z'))).toBe('2027-04-17');
    expect(dayOf(Date.parse('2027-04-18T03:00:00Z'))).toBe('2027-04-18');
  });

  it('entende as 26h de sábado como as 2h de domingo', () => {
    expect(new Date(instantAt('2027-04-17', 26)).toISOString()).toBe('2027-04-18T05:00:00.000Z');
  });
});

describe('dias úteis do banco', () => {
  it.each([
    [2024, '2024-03-31'],
    [2026, '2026-04-05'],
    [2027, '2027-03-28'],
    [2038, '2038-04-25'],
  ])('acha a Páscoa de %i', (year, easter) => {
    expect(easterOf(year)).toBe(easter);
  });

  it.each([
    ['Carnaval, segunda', '2027-02-08'],
    ['Carnaval, terça', '2027-02-09'],
    ['Sexta-feira Santa', '2027-03-26'],
    ['Corpus Christi', '2027-05-27'],
    ['Consciência Negra', '2026-11-20'],
    ['Tiradentes', '2027-04-21'],
    ['sábado', '2027-04-17'],
    ['domingo', '2027-04-18'],
  ])('não conta %s', (_name, day) => {
    expect(isBusinessDay(day)).toBe(false);
  });

  it('conta a Quarta-feira de Cinzas', () => {
    expect(isBusinessDay('2027-02-10')).toBe(true);
  });

  it('pula fim de semana e feriado ao somar dias úteis', () => {
    // Quinta, 24 de dezembro de 2026: 25 é Natal, 26 e 27 são fim de semana.
    expect(addBusinessDays('2026-12-24', 1)).toBe('2026-12-28');
    // Sexta antes do Carnaval de 2027: só volta a contar na quarta.
    expect(addBusinessDays('2027-02-05', 3)).toBe('2027-02-12');
  });

  it('com zero dias, leva o sábado para a segunda e deixa a terça onde está', () => {
    expect(addBusinessDays('2027-04-17', 0)).toBe('2027-04-19');
    expect(addBusinessDays('2027-04-20', 0)).toBe('2027-04-20');
  });
});

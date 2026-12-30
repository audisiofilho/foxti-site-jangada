// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react';
import type { BoxOffice } from '../box-office/box-office';
import type { Records } from '../box-office/records';
import type { Instant } from '../domain/calendar';
import type { SimulatedGateway } from '../payment/simulated-gateway';

interface BoxOfficeServices {
  office: BoxOffice;
  /** Só a demonstração tem isto: a pessoa faz o papel do banco. */
  bank: SimulatedGateway;
}

export const BoxOfficeContext = createContext<BoxOfficeServices | null>(null);

function useServices(): BoxOfficeServices {
  const services = useContext(BoxOfficeContext);
  if (!services) throw new Error('Falta o BoxOfficeContext em volta desta tela.');
  return services;
}

export const useBoxOffice = (): BoxOffice => useServices().office;
export const useBank = (): SimulatedGateway => useServices().bank;

export function useRecords(): Records {
  const { ledger } = useBoxOffice();
  return useSyncExternalStore(
    (listener) => ledger.subscribe(listener),
    () => ledger.records,
  );
}

const HALF_MINUTE = 30_000;

/** O relógio da demonstração, atualizado no intervalo pedido e quando alguém o adianta. */
export function useNow(every = HALF_MINUTE): Instant {
  const { ledger } = useBoxOffice();
  const { clockAhead } = useRecords();
  const [now, setNow] = useState(() => ledger.now());
  useEffect(() => {
    const update = () => setNow(ledger.now());
    update();
    const timer = setInterval(update, every);
    return () => clearInterval(timer);
  }, [ledger, every, clockAhead]);
  return now;
}

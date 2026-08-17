import { USUARIO_DEMO_ID, VENDEDOR_DEMO_ID } from '@/data/config';
import type { Rol } from '../types';
import type { MareaSlice } from './base';
import { estadoInicialCatalog } from './catalog';
import { estadoInicialCart } from './cart';
import { estadoInicialOrders } from './orders';

export interface SessionState {
  /** Rol del login simulado. `null` = aún no se ha elegido en "/". */
  rol: Rol | null;
  usuarioId: string;
  /** Vendedor del panel: fijo en la demo (Pesqueira de Ribeira). */
  vendedorActivoId: string;
}

export interface SessionActions {
  setRol: (rol: Rol | null) => void;
  /** Vuelve al seed. `persist` reescribe localStorage con este estado. */
  resetDemo: () => void;
}

export type SessionSlice = SessionState & SessionActions;

export function estadoInicialSession(): SessionState {
  return {
    rol: null,
    usuarioId: USUARIO_DEMO_ID,
    vendedorActivoId: VENDEDOR_DEMO_ID,
  };
}

export const createSessionSlice: MareaSlice<SessionSlice> = (set) => ({
  ...estadoInicialSession(),

  setRol: (rol) => set({ rol }),

  resetDemo: () =>
    set({
      ...estadoInicialSession(),
      ...estadoInicialCatalog(),
      ...estadoInicialCart(),
      ...estadoInicialOrders(),
    }),
});

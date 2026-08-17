import type { StateCreator } from 'zustand';
import type { MareaState } from '../store';

/**
 * Firma común de los slices: todos ven el estado completo del store (para poder
 * leer catálogo desde el carrito, o carrito desde pedidos) y conviven con el
 * middleware `persist`.
 */
export type MareaSlice<T> = StateCreator<
  MareaState,
  [['zustand/persist', unknown]],
  [],
  T
>;

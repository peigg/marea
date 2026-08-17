import { PRODUCTOS } from '@/data';
import type { NuevoProducto, Producto } from '../types';
import type { MareaSlice } from './base';

export interface CatalogState {
  /** Catálogo vivo: seed + altas y ediciones hechas durante la demo. */
  productos: Producto[];
}

export interface CatalogActions {
  addProduct: (input: NuevoProducto, vendedorId: string) => Producto;
  updateProduct: (
    id: string,
    cambios: Partial<Omit<Producto, 'id' | 'vendedorId'>>,
  ) => void;
  toggleDisponibleHoy: (id: string) => void;
}

export type CatalogSlice = CatalogState & CatalogActions;

/** Copia fresca del seed: el array original nunca se muta. */
export function estadoInicialCatalog(): CatalogState {
  return { productos: PRODUCTOS.map((p) => ({ ...p })) };
}

function nuevoId(productos: Producto[]): string {
  let n = productos.length + 1;
  let id = `prod-nuevo-${n}`;
  while (productos.some((p) => p.id === id)) {
    n += 1;
    id = `prod-nuevo-${n}`;
  }
  return id;
}

export const createCatalogSlice: MareaSlice<CatalogSlice> = (set, get) => ({
  ...estadoInicialCatalog(),

  addProduct: (input, vendedorId) => {
    const producto: Producto = { ...input, id: nuevoId(get().productos), vendedorId };
    set((state) => ({ productos: [producto, ...state.productos] }));
    return producto;
  },

  updateProduct: (id, cambios) => {
    set((state) => ({
      productos: state.productos.map((p) => (p.id === id ? { ...p, ...cambios } : p)),
    }));
  },

  toggleDisponibleHoy: (id) => {
    set((state) => ({
      productos: state.productos.map((p) =>
        p.id === id ? { ...p, disponibleHoy: !p.disponibleHoy } : p,
      ),
    }));
  },
});

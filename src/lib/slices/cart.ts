import type { LineaCarrito, ResultadoAddToCart } from '../types';
import type { MareaSlice } from './base';

export interface CartState {
  lineas: LineaCarrito[];
  /** Vendedor del carrito activo. Regla 1: un pedido, un único vendedor. */
  vendedorId: string | null;
}

export interface CartActions {
  /**
   * Añade al carrito. Si el producto es de otro vendedor NO modifica nada y
   * devuelve el conflicto: la regla vive aquí, la UI solo la representa.
   */
  addToCart: (productoId: string, cantidad?: number) => ResultadoAddToCart;
  /** "Vaciar y añadir": resuelve el conflicto de vendedor descartando el carrito. */
  vaciarYAnadir: (productoId: string, cantidad?: number) => ResultadoAddToCart;
  setCantidad: (productoId: string, cantidad: number) => void;
  removeFromCart: (productoId: string) => void;
  clearCart: () => void;
  /** Recompra: llena el carrito con las líneas de un pedido anterior. */
  recomprar: (pedidoId: string) => ResultadoAddToCart;
}

export type CartSlice = CartState & CartActions;

export function estadoInicialCart(): CartState {
  return { lineas: [], vendedorId: null };
}

export const createCartSlice: MareaSlice<CartSlice> = (set, get) => ({
  ...estadoInicialCart(),

  addToCart: (productoId, cantidad = 1) => {
    const { productos, lineas, vendedorId } = get();
    const producto = productos.find((p) => p.id === productoId);

    if (!producto) return { ok: false, motivo: 'producto_desconocido' };
    if (!producto.disponibleHoy) return { ok: false, motivo: 'no_disponible' };

    if (vendedorId && vendedorId !== producto.vendedorId) {
      return {
        ok: false,
        motivo: 'vendedor_distinto',
        vendedorActualId: vendedorId,
        vendedorNuevoId: producto.vendedorId,
      };
    }

    const enCarrito = lineas.find((l) => l.productoId === productoId)?.cantidad ?? 0;
    if (enCarrito + cantidad > producto.stock) return { ok: false, motivo: 'sin_stock' };

    set({
      vendedorId: producto.vendedorId,
      lineas: enCarrito
        ? lineas.map((l) =>
            l.productoId === productoId ? { ...l, cantidad: l.cantidad + cantidad } : l,
          )
        : [...lineas, { productoId, cantidad }],
    });
    return { ok: true };
  },

  vaciarYAnadir: (productoId, cantidad = 1) => {
    set(estadoInicialCart());
    return get().addToCart(productoId, cantidad);
  },

  setCantidad: (productoId, cantidad) => {
    if (cantidad <= 0) {
      get().removeFromCart(productoId);
      return;
    }
    const producto = get().productos.find((p) => p.id === productoId);
    const tope = producto ? Math.min(cantidad, producto.stock) : cantidad;
    set((state) => ({
      lineas: state.lineas.map((l) =>
        l.productoId === productoId ? { ...l, cantidad: tope } : l,
      ),
    }));
  },

  removeFromCart: (productoId) => {
    const lineas = get().lineas.filter((l) => l.productoId !== productoId);
    set({ lineas, vendedorId: lineas.length ? get().vendedorId : null });
  },

  clearCart: () => set(estadoInicialCart()),

  recomprar: (pedidoId) => {
    const { pedidos, productos } = get();
    const pedido = pedidos.find((p) => p.id === pedidoId);
    if (!pedido) return { ok: false, motivo: 'producto_desconocido' };

    const lineas: LineaCarrito[] = [];
    for (const linea of pedido.lineas) {
      const producto = productos.find(
        (p) => p.id === linea.productoId && p.vendedorId === pedido.vendedorId,
      );
      if (!producto || !producto.disponibleHoy || producto.stock <= 0) continue;
      lineas.push({
        productoId: producto.id,
        cantidad: Math.min(linea.cantidad, producto.stock),
      });
    }

    if (!lineas.length) return { ok: false, motivo: 'no_disponible' };

    set({ lineas, vendedorId: pedido.vendedorId });
    return { ok: true };
  },
});

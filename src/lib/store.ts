'use client';

import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { STORAGE_KEY, VENDEDORES, vendedorPorId } from '@/data';
import { calcularGastosEnvio, faltaParaEnvioGratis, redondear2 } from './pricing';
import type { CatalogSlice } from './slices/catalog';
import { createCatalogSlice } from './slices/catalog';
import type { CartSlice } from './slices/cart';
import { createCartSlice } from './slices/cart';
import type { OrdersSlice } from './slices/orders';
import { createOrdersSlice } from './slices/orders';
import type { SessionSlice } from './slices/session';
import { createSessionSlice } from './slices/session';
import type { LineaCarrito, Producto, ResumenCarrito, Vendedor } from './types';
import type { NotaVendedor } from './valoraciones';
import { notaVendedor } from './valoraciones';

/** Estado completo: los 4 slices del plan combinados en un único store. */
export type MareaState = SessionSlice & CatalogSlice & CartSlice & OrdersSlice;

/**
 * Store único compartido por las dos superficies. Se persiste en localStorage
 * con `skipHydration: true`: la rehidratación la dispara `<StoreHydration />`
 * ya en el cliente, de forma que el HTML del servidor y el primer render del
 * navegador coinciden siempre (ver `useHydrated`).
 */
export const useMareaStore = create<MareaState>()(
  persist(
    (...args) => ({
      ...createSessionSlice(...args),
      ...createCatalogSlice(...args),
      ...createCartSlice(...args),
      ...createOrdersSlice(...args),
    }),
    {
      name: STORAGE_KEY,
      // Subir la versión al cambiar los datos seed persistidos (pedidos, pagos,
      // catálogo): sin `migrate`, zustand descarta el estado viejo y la demo
      // vuelve al seed nuevo. Es lo que se quiere aquí; un navegador que ya la
      // abrió antes seguiría enseñando pedidos y estados de pago caducados.
      version: 2,
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      // Solo datos: las acciones se recrean en cada arranque.
      partialize: (state) => ({
        rol: state.rol,
        productos: state.productos,
        lineas: state.lineas,
        vendedorId: state.vendedorId,
        pedidos: state.pedidos,
        pagos: state.pagos,
        valoraciones: state.valoraciones,
      }),
    },
  ),
);

// ── Cálculo del carrito (pura, reutilizable fuera de React) ──

export function resumenCarrito(
  lineasCarrito: LineaCarrito[],
  productos: Producto[],
  vendedorId: string | null,
): ResumenCarrito {
  const lineas = lineasCarrito.flatMap((linea) => {
    const producto = productos.find((p) => p.id === linea.productoId);
    if (!producto) return [];
    return [
      {
        producto,
        cantidad: linea.cantidad,
        subtotal: redondear2(producto.precio * linea.cantidad),
      },
    ];
  });

  const subtotal = redondear2(lineas.reduce((acc, l) => acc + l.subtotal, 0));
  const gastosEnvio = lineas.length ? calcularGastosEnvio(subtotal) : 0;

  return {
    lineas,
    vendedor: (vendedorId ? vendedorPorId(vendedorId) : undefined) ?? null,
    numArticulos: lineas.reduce((acc, l) => acc + l.cantidad, 0),
    subtotal,
    gastosEnvio,
    total: redondear2(subtotal + gastosEnvio),
    faltaParaEnvioGratis: lineas.length ? faltaParaEnvioGratis(subtotal) : 0,
  };
}

// ── Selectores de conveniencia ──
// Devuelven referencias estables o pasan por useMemo: nunca crean objetos nuevos
// dentro del selector de Zustand (provocaría renders en bucle).

export function useResumenCarrito(): ResumenCarrito {
  const lineas = useMareaStore((s) => s.lineas);
  const productos = useMareaStore((s) => s.productos);
  const vendedorId = useMareaStore((s) => s.vendedorId);
  return useMemo(
    () => resumenCarrito(lineas, productos, vendedorId),
    [lineas, productos, vendedorId],
  );
}

/** Número total de artículos, para el badge del TabBar. */
export function useNumArticulosCarrito(): number {
  return useMareaStore((s) => s.lineas.reduce((acc, l) => acc + l.cantidad, 0));
}

export function useProducto(id: string): Producto | undefined {
  return useMareaStore((s) => s.productos.find((p) => p.id === id));
}

export function useProductosDeVendedor(vendedorId: string): Producto[] {
  const productos = useMareaStore((s) => s.productos);
  return useMemo(
    () => productos.filter((p) => p.vendedorId === vendedorId),
    [productos, vendedorId],
  );
}

export function usePedido(id: string) {
  return useMareaStore((s) => s.pedidos.find((p) => p.id === id));
}

export function usePedidosDeVendedor(vendedorId: string) {
  const pedidos = useMareaStore((s) => s.pedidos);
  return useMemo(
    () => pedidos.filter((p) => p.vendedorId === vendedorId),
    [pedidos, vendedorId],
  );
}

export function useValoracionesDeVendedor(vendedorId: string) {
  const valoraciones = useMareaStore((s) => s.valoraciones);
  return useMemo(
    () => valoraciones.filter((v) => v.vendedorId === vendedorId),
    [valoraciones, vendedorId],
  );
}

/**
 * Nota del vendedor combinada (histórico + valoraciones de la demo). Todas las
 * superficies que la pintan pasan por aquí para enseñar el mismo número.
 * Acepta `undefined` para poder llamarse antes de comprobar si el vendedor existe.
 */
export function useNotaVendedor(vendedor: Vendedor | undefined): NotaVendedor {
  const valoraciones = useMareaStore((s) => s.valoraciones);
  return useMemo(
    () => (vendedor ? notaVendedor(vendedor, valoraciones) : { media: null, num: 0 }),
    [vendedor, valoraciones],
  );
}

/** Vendedor del panel simulado. Los vendedores no cambian durante la demo. */
export function useVendedorActivo(): Vendedor {
  const id = useMareaStore((s) => s.vendedorActivoId);
  return vendedorPorId(id) ?? VENDEDORES[0];
}

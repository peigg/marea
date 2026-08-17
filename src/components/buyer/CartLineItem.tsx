'use client';

import { ProductImage } from '@/components/ui';
import { eur, precioPorUnidad } from '@/lib/format';
import { useMareaStore } from '@/lib/store';
import type { ResumenCarrito } from '@/lib/types';
import { QuantityStepper } from './QuantityStepper';

/**
 * Línea del carrito: cantidad editable con tope en el stock del catálogo y
 * subtotal ya calculado por `useResumenCarrito` (la aritmética vive en lib/pricing).
 */
export function CartLineItem({ linea }: { linea: ResumenCarrito['lineas'][number] }) {
  const setCantidad = useMareaStore((s) => s.setCantidad);
  const removeFromCart = useMareaStore((s) => s.removeFromCart);
  const { producto, cantidad, subtotal } = linea;

  return (
    <div className="flex gap-3 rounded-2xl border border-borde bg-white p-3 shadow-sm">
      <ProductImage
        id={producto.id}
        categoria={producto.categoria}
        presentacion={producto.presentacion}
        nombre={producto.nombreComercial}
        tamano="sm"
      />

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-semibold text-tinta">{producto.nombreComercial}</p>
            <p className="text-xs text-tinta-suave">
              {precioPorUnidad(producto.precio, producto.unidadVenta)}
            </p>
          </div>
          <button
            type="button"
            aria-label={`Quitar ${producto.nombreComercial} del carrito`}
            onClick={() => removeFromCart(producto.id)}
            className="shrink-0 cursor-pointer rounded-full px-1.5 text-tinta-suave transition-colors hover:text-peligro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marea"
          >
            ✕
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <QuantityStepper
            cantidad={cantidad}
            max={producto.stock}
            onCambio={(nueva) => setCantidad(producto.id, nueva)}
          />
          <p className="font-semibold text-marea">{eur(subtotal)}</p>
        </div>
      </div>
    </div>
  );
}

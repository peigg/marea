'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';
import { abrevUnidad, etiquetaPresentacion } from '@/lib/format';
import { redondear2 } from '@/lib/pricing';
import { useMareaStore } from '@/lib/store';
import type { Producto } from '@/lib/types';
import { Badge, Card, LonjaBadge, ProductImage } from '@/components/ui';

/**
 * Campo numérico de edición rápida: mantiene el valor local mientras se teclea
 * y confirma en blur o Enter. Si el valor no es válido, vuelve al del catálogo.
 */
function CeldaNumerica({
  valor,
  onCommit,
  min,
  step,
  entero = false,
  etiqueta,
  sufijo,
}: {
  valor: number;
  onCommit: (nuevo: number) => void;
  min: number;
  step: number;
  entero?: boolean;
  etiqueta: string;
  sufijo?: string;
}) {
  const [texto, setTexto] = useState(String(valor));
  const [valorPrevio, setValorPrevio] = useState(valor);

  // Si otro sitio cambia el valor (p. ej. un checkout descuenta stock), refleja
  // el catálogo. Patrón "adjusting state when props change" de la doc de React:
  // se ajusta durante el render, sin efecto.
  if (valor !== valorPrevio) {
    setValorPrevio(valor);
    setTexto(String(valor));
  }

  const confirmar = () => {
    const n = Number(texto);
    if (!Number.isFinite(n) || n < min) {
      setTexto(String(valor));
      return;
    }
    const limpio = entero ? Math.round(n) : redondear2(n);
    setTexto(String(limpio));
    if (limpio !== valor) onCommit(limpio);
  };

  return (
    <span className="inline-flex items-center gap-1">
      <input
        type="number"
        inputMode="decimal"
        aria-label={etiqueta}
        min={min}
        step={step}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onBlur={confirmar}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
        }}
        className="w-20 rounded-lg border border-borde bg-white px-2 py-1.5 text-right text-sm tabular-nums focus:outline-2 focus:outline-marea"
      />
      {sufijo && <span className="text-xs text-tinta-suave">{sufijo}</span>}
    </span>
  );
}

function InterruptorDisponible({
  activo,
  onToggle,
  nombre,
}: {
  activo: boolean;
  onToggle: () => void;
  nombre: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      aria-label={`Disponible hoy: ${nombre}`}
      onClick={onToggle}
      className={cn(
        'relative h-6 w-11 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marea',
        activo ? 'bg-estado-entregado' : 'bg-borde',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-[left]',
          activo ? 'left-[1.375rem]' : 'left-0.5',
        )}
      />
    </button>
  );
}

/**
 * Tabla del catálogo vendor con edición rápida en línea: precio, stock y
 * "disponible hoy" se guardan directamente en el store (y por tanto se ven al
 * instante en la superficie comprador). La lonja de origen es columna fija.
 */
export function CatalogTable({ productos }: { productos: Producto[] }) {
  const updateProduct = useMareaStore((s) => s.updateProduct);
  const toggleDisponibleHoy = useMareaStore((s) => s.toggleDisponibleHoy);

  return (
    <Card padding={false} className="overflow-x-auto">
      <table className="w-full min-w-[52rem] text-left text-sm">
        <thead>
          <tr className="border-b border-borde text-xs font-semibold uppercase tracking-wide text-tinta-suave">
            <th scope="col" className="px-4 py-3">Producto</th>
            <th scope="col" className="px-4 py-3">Lonja de origen</th>
            <th scope="col" className="px-4 py-3">Presentación</th>
            <th scope="col" className="px-4 py-3 text-right">Precio</th>
            <th scope="col" className="px-4 py-3 text-right">Stock</th>
            <th scope="col" className="px-4 py-3">Disponible hoy</th>
          </tr>
        </thead>
        <tbody>
          {productos.map((producto) => (
            <tr
              key={producto.id}
              className={cn(
                'border-b border-borde last:border-b-0',
                !producto.disponibleHoy && 'bg-hielo/60',
              )}
            >
              <td className="px-4 py-3">
                <div className={cn('flex items-center gap-3', !producto.disponibleHoy && 'opacity-60')}>
                  <ProductImage
                    id={producto.id}
                    categoria={producto.categoria}
                    presentacion={producto.presentacion}
                    nombre={producto.nombreComercial}
                    tamano="sm"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-tinta">{producto.nombreComercial}</p>
                    <p className="text-xs italic text-tinta-suave">{producto.nombreCientifico}</p>
                    <p className="text-xs text-tinta-suave">{producto.formato}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <LonjaBadge lonja={producto.lonjaOrigen} />
              </td>
              <td className="px-4 py-3">
                <Badge tono={producto.presentacion === 'fresco' ? 'espuma' : 'hielo'}>
                  {etiquetaPresentacion(producto.presentacion)}
                </Badge>
              </td>
              <td className="px-4 py-3 text-right">
                <CeldaNumerica
                  valor={producto.precio}
                  min={0.05}
                  step={0.05}
                  etiqueta={`Precio de ${producto.nombreComercial} en euros`}
                  sufijo={`€/${abrevUnidad(producto.unidadVenta)}`}
                  onCommit={(precio) => updateProduct(producto.id, { precio })}
                />
              </td>
              <td className="px-4 py-3 text-right">
                <CeldaNumerica
                  valor={producto.stock}
                  min={0}
                  step={1}
                  entero
                  etiqueta={`Stock de ${producto.nombreComercial}`}
                  sufijo={abrevUnidad(producto.unidadVenta)}
                  onCommit={(stock) => updateProduct(producto.id, { stock })}
                />
              </td>
              <td className="px-4 py-3">
                <InterruptorDisponible
                  activo={producto.disponibleHoy}
                  nombre={producto.nombreComercial}
                  onToggle={() => toggleDisponibleHoy(producto.id)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

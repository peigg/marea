import Link from 'next/link';
import { Badge, LonjaBadge, ProductImage } from '@/components/ui';
import { cn } from '@/lib/cn';
import { precioPorUnidad } from '@/lib/format';
import type { Producto } from '@/lib/types';

/**
 * Tarjeta de producto en listados (inicio, buscar, tienda del vendedor).
 * Regla 3: la lonja de origen SIEMPRE visible como badge (C2). El precio se
 * lee del producto del catálogo vivo, nunca se cachea (regla 2).
 */
export function ProductCard({
  producto,
  className,
}: {
  producto: Producto;
  className?: string;
}) {
  const agotado = !producto.disponibleHoy || producto.stock <= 0;

  return (
    <Link
      href={`/producto/${producto.id}`}
      className={cn(
        'flex items-center gap-3 rounded-2xl border border-borde bg-white p-3 shadow-sm transition-colors hover:border-marea',
        className,
      )}
    >
      <ProductImage
        id={producto.id}
        categoria={producto.categoria}
        presentacion={producto.presentacion}
        nombre={producto.nombreComercial}
        tamano="sm"
        className={cn(agotado && 'opacity-50')}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="truncate font-semibold text-tinta">{producto.nombreComercial}</p>
        <p className="truncate text-xs text-tinta-suave">{producto.formato}</p>
        <LonjaBadge lonja={producto.lonjaOrigen} className="self-start" />
        {(producto.etiquetaOferta || agotado) && (
          <span className="flex flex-wrap gap-1">
            {producto.etiquetaOferta && <Badge tono="coral">{producto.etiquetaOferta}</Badge>}
            {agotado && <Badge tono="neutro">Hoy no disponible</Badge>}
          </span>
        )}
      </div>

      <p className="shrink-0 self-start text-right font-semibold text-marea">
        {precioPorUnidad(producto.precio, producto.unidadVenta)}
      </p>
    </Link>
  );
}

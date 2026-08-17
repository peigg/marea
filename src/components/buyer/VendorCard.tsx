'use client';

import Link from 'next/link';
import { Badge, LonjaBadge, Stars } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useNotaVendedor } from '@/lib/store';
import type { Vendedor } from '@/lib/types';

/** Tarjeta de proveedor en la búsqueda: zona y valoración media a la vista (C4). */
export function VendorCard({
  vendedor,
  className,
}: {
  vendedor: Vendedor;
  className?: string;
}) {
  const nota = useNotaVendedor(vendedor);

  return (
    <Link
      href={`/vendedor/${vendedor.id}`}
      className={cn(
        'flex flex-col gap-2 rounded-2xl border border-borde bg-white p-4 shadow-sm transition-colors hover:border-marea',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="font-display text-lg font-semibold text-tinta">{vendedor.nombre}</p>
        {vendedor.verificado && (
          <Badge tono="marea" className="shrink-0">
            <span aria-hidden>✓</span> Verificado
          </Badge>
        )}
      </div>

      <LonjaBadge lonja={vendedor.lonja} zona={vendedor.zona} className="self-start" />

      <p className="line-clamp-2 text-sm text-tinta-suave">{vendedor.descripcion}</p>

      {nota.media !== null && (
        <p className="flex items-center gap-2 text-sm text-tinta-suave">
          <Stars puntuacion={nota.media} mostrarNumero tamano="sm" />
          <span>({nota.num} valoraciones)</span>
        </p>
      )}
    </Link>
  );
}

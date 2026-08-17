import { cn } from '@/lib/cn';

/**
 * Placeholders de carga de la superficie comprador. Se muestran mientras
 * `useHydrated()` es `false` (regla de oro F0): así el HTML del servidor y el
 * primer render del cliente coinciden y no hay errores de hidratación.
 */

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-xl bg-espuma', className)} />;
}

/** Lista de tarjetas fantasma con la silueta de una fila de producto/pedido. */
export function SkeletonLista({ filas = 3, className }: { filas?: number; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-3', className)} aria-hidden>
      {Array.from({ length: filas }, (_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 rounded-2xl border border-borde bg-white p-3"
        >
          <Skeleton className="size-16 shrink-0" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

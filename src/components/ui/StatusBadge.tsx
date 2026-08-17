import { cn } from '@/lib/cn';
import { etiquetaEstado } from '@/lib/format';
import type { EstadoPedido } from '@/lib/types';

/**
 * Clases literales por estado: Tailwind necesita ver el nombre completo, así que
 * nunca se interpolan (`bg-estado-${estado}` no generaría CSS).
 */
export const CLASES_ESTADO: Record<EstadoPedido, { fondo: string; texto: string; borde: string }> =
  {
    confirmado: {
      fondo: 'bg-estado-confirmado',
      texto: 'text-estado-confirmado',
      borde: 'border-estado-confirmado',
    },
    preparando: {
      fondo: 'bg-estado-preparando',
      texto: 'text-estado-preparando',
      borde: 'border-estado-preparando',
    },
    en_camino: {
      fondo: 'bg-estado-en-camino',
      texto: 'text-estado-en-camino',
      borde: 'border-estado-en-camino',
    },
    entregado: {
      fondo: 'bg-estado-entregado',
      texto: 'text-estado-entregado',
      borde: 'border-estado-entregado',
    },
  };

export function StatusBadge({
  estado,
  className,
}: {
  estado: EstadoPedido;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold text-white',
        CLASES_ESTADO[estado].fondo,
        className,
      )}
    >
      {etiquetaEstado(estado)}
    </span>
  );
}

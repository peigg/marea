import { cn } from '@/lib/cn';
import { SECUENCIA_ESTADOS, indiceEstado } from '@/lib/estados';
import { etiquetaEstado, fechaHora } from '@/lib/format';
import type { EstadoPedido, Pedido } from '@/lib/types';
import { CLASES_ESTADO } from './StatusBadge';

interface StatusTimelineProps {
  estado: EstadoPedido;
  /** Fechas reales de cada salto; los pasos futuros se pintan apagados. */
  historial?: Pedido['historialEstados'];
  className?: string;
}

export function StatusTimeline({ estado, historial = [], className }: StatusTimelineProps) {
  const actual = indiceEstado(estado);

  return (
    <ol className={cn('flex flex-col', className)}>
      {SECUENCIA_ESTADOS.map((paso, i) => {
        const alcanzado = i <= actual;
        const fecha = historial.find((h) => h.estado === paso)?.fecha;
        const ultimo = i === SECUENCIA_ESTADOS.length - 1;

        return (
          <li key={paso} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                aria-hidden
                className={cn(
                  'mt-1 size-3.5 shrink-0 rounded-full border-2',
                  alcanzado
                    ? cn(CLASES_ESTADO[paso].fondo, CLASES_ESTADO[paso].borde)
                    : 'border-borde bg-white',
                )}
              />
              {!ultimo && (
                <span
                  aria-hidden
                  className={cn(
                    'w-0.5 flex-1',
                    i < actual ? CLASES_ESTADO[paso].fondo : 'bg-borde',
                  )}
                />
              )}
            </div>

            <div className={cn('pb-5', ultimo && 'pb-0')}>
              <p
                className={cn(
                  'text-sm font-semibold',
                  alcanzado ? CLASES_ESTADO[paso].texto : 'text-tinta-suave',
                )}
              >
                {etiquetaEstado(paso)}
                {i === actual && <span className="ml-2 text-xs text-tinta-suave">· ahora</span>}
              </p>
              {fecha && <p className="text-xs text-tinta-suave">{fechaHora(fecha)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

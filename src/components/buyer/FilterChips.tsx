'use client';

import { cn } from '@/lib/cn';

export interface OpcionChip {
  valor: string;
  etiqueta: string;
}

interface FilterChipsProps {
  /** Etiqueta accesible del grupo ("Presentación", "Lonja de origen"…). */
  etiqueta: string;
  opciones: OpcionChip[];
  valor: string;
  onCambio: (valor: string) => void;
  className?: string;
}

/** Fila de chips de filtro de selección única, con scroll horizontal en móvil. */
export function FilterChips({ etiqueta, opciones, valor, onCambio, className }: FilterChipsProps) {
  return (
    <div
      role="radiogroup"
      aria-label={etiqueta}
      className={cn('-mx-4 flex gap-2 overflow-x-auto px-4 pb-1', className)}
    >
      {opciones.map((opcion) => {
        const activa = opcion.valor === valor;
        return (
          <button
            key={opcion.valor}
            type="button"
            role="radio"
            aria-checked={activa}
            onClick={() => onCambio(opcion.valor)}
            className={cn(
              'shrink-0 cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marea',
              activa
                ? 'border-marea bg-marea text-white'
                : 'border-borde bg-white text-tinta-suave hover:border-marea hover:text-marea',
            )}
          >
            {opcion.etiqueta}
          </button>
        );
      })}
    </div>
  );
}

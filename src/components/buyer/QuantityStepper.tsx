'use client';

import { cn } from '@/lib/cn';
import { numero } from '@/lib/format';

interface QuantityStepperProps {
  cantidad: number;
  onCambio: (cantidad: number) => void;
  /** Por debajo del mínimo no se baja (en el carrito, borrar es otra acción). */
  min?: number;
  /** Normalmente el stock del producto (regla 2: lo dicta el catálogo). */
  max: number;
  className?: string;
}

const BOTON =
  'flex size-9 cursor-pointer items-center justify-center rounded-full border border-borde bg-white ' +
  'text-lg font-semibold text-marea transition-colors hover:bg-espuma ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marea ' +
  'disabled:cursor-not-allowed disabled:opacity-40';

export function QuantityStepper({
  cantidad,
  onCambio,
  min = 1,
  max,
  className,
}: QuantityStepperProps) {
  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      <button
        type="button"
        aria-label="Quitar uno"
        disabled={cantidad <= min}
        onClick={() => onCambio(Math.max(min, cantidad - 1))}
        className={BOTON}
      >
        −
      </button>
      <span aria-live="polite" className="min-w-6 text-center font-semibold text-tinta">
        {numero(cantidad)}
      </span>
      <button
        type="button"
        aria-label="Añadir uno"
        disabled={cantidad >= max}
        onClick={() => onCambio(Math.min(max, cantidad + 1))}
        className={BOTON}
      >
        +
      </button>
    </div>
  );
}

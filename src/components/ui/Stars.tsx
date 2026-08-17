'use client';

import { cn } from '@/lib/cn';
import { numero } from '@/lib/format';

const VALORES = [1, 2, 3, 4, 5] as const;
export type Puntuacion = (typeof VALORES)[number];

const TAMANOS = { sm: 'text-sm', md: 'text-lg', lg: 'text-2xl' } as const;

interface StarsProps {
  /** Puntuación mostrada. En modo edición, la seleccionada. */
  puntuacion: number;
  /** Si se pasa, el componente pasa a modo edición (botones pulsables). */
  onChange?: (puntuacion: Puntuacion) => void;
  /** Muestra el número junto a las estrellas ("4,8"). */
  mostrarNumero?: boolean;
  tamano?: keyof typeof TAMANOS;
  className?: string;
}

export function Stars({
  puntuacion,
  onChange,
  mostrarNumero = false,
  tamano = 'md',
  className,
}: StarsProps) {
  const editable = typeof onChange === 'function';

  return (
    <span className={cn('inline-flex items-center gap-1', TAMANOS[tamano], className)}>
      <span
        className="inline-flex"
        role={editable ? 'radiogroup' : undefined}
        aria-label={editable ? 'Puntuación' : undefined}
      >
        {VALORES.map((valor) => {
          const marcada = valor <= Math.round(puntuacion);
          const estrella = (
            <span aria-hidden className={marcada ? 'text-coral' : 'text-borde'}>
              ★
            </span>
          );

          if (!editable) return <span key={valor}>{estrella}</span>;

          return (
            <button
              key={valor}
              type="button"
              role="radio"
              aria-checked={valor === Math.round(puntuacion)}
              aria-label={`${valor} de 5`}
              onClick={() => onChange(valor)}
              className="cursor-pointer px-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marea"
            >
              {estrella}
            </button>
          );
        })}
      </span>

      {!editable && (
        <span className="sr-only">{`${numero(puntuacion)} de 5`}</span>
      )}
      {mostrarNumero && (
        <span aria-hidden className="text-sm font-semibold text-tinta-suave">
          {numero(puntuacion)}
        </span>
      )}
    </span>
  );
}

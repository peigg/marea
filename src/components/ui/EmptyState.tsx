import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface EmptyStateProps {
  /** Emoji o icono decorativo. */
  icono?: ReactNode;
  titulo: string;
  descripcion?: string;
  /** CTA opcional: normalmente un `<ButtonLink>`. */
  accion?: ReactNode;
  className?: string;
}

export function EmptyState({ icono = '🌊', titulo, descripcion, accion, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 rounded-2xl border border-dashed border-borde bg-white/60 px-6 py-12 text-center',
        className,
      )}
    >
      <span aria-hidden className="text-4xl">
        {icono}
      </span>
      <p className="font-display text-lg font-semibold text-tinta">{titulo}</p>
      {descripcion && <p className="max-w-sm text-sm text-tinta-suave">{descripcion}</p>}
      {accion && <div className="mt-2">{accion}</div>}
    </div>
  );
}

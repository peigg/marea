'use client';

import { useEffect, useId } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface ModalProps {
  abierto: boolean;
  onCerrar: () => void;
  titulo: string;
  descripcion?: string;
  children?: ReactNode;
  /** Botones del pie, de izquierda a derecha. */
  acciones?: ReactNode;
  className?: string;
}

export function Modal({
  abierto,
  onCerrar,
  titulo,
  descripcion,
  children,
  acciones,
  className,
}: ModalProps) {
  const tituloId = useId();

  useEffect(() => {
    if (!abierto) return;
    const alPulsar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar();
    };
    document.addEventListener('keydown', alPulsar);
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', alPulsar);
      document.body.style.overflow = overflowPrevio;
    };
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onCerrar}
        className="absolute inset-0 cursor-default bg-tinta/50"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        className={cn(
          'relative w-full max-w-md rounded-2xl border border-borde bg-white p-5 shadow-xl',
          className,
        )}
      >
        <h2 id={tituloId} className="font-display text-xl font-semibold text-tinta">
          {titulo}
        </h2>
        {descripcion && <p className="mt-2 text-sm text-tinta-suave">{descripcion}</p>}
        {children && <div className="mt-4">{children}</div>}
        {acciones && <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{acciones}</div>}
      </div>
    </div>
  );
}

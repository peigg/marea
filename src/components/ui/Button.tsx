'use client';

import Link from 'next/link';
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type VarianteBoton = 'primario' | 'secundario' | 'fantasma' | 'peligro';
export type TamanoBoton = 'sm' | 'md' | 'lg';

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marea ' +
  'disabled:cursor-not-allowed disabled:opacity-50';

const VARIANTES: Record<VarianteBoton, string> = {
  primario: 'bg-coral text-white hover:bg-coral-hondo',
  secundario: 'bg-marea text-white hover:bg-marea-hondo',
  fantasma: 'border border-borde bg-white text-marea hover:bg-espuma',
  peligro: 'border border-peligro bg-white text-peligro hover:bg-peligro hover:text-white',
};

const TAMANOS: Record<TamanoBoton, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-base',
  lg: 'px-6 py-3.5 text-lg',
};

interface EstiloBoton {
  variante?: VarianteBoton;
  tamano?: TamanoBoton;
  /** Ocupa todo el ancho disponible. */
  ancho?: boolean;
  className?: string;
  children: ReactNode;
}

function clases({ variante = 'primario', tamano = 'md', ancho, className }: EstiloBoton) {
  return cn(BASE, VARIANTES[variante], TAMANOS[tamano], ancho && 'w-full', className);
}

type ButtonProps = EstiloBoton &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>;

export function Button({ variante, tamano, ancho, className, children, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={clases({ variante, tamano, ancho, className, children })}
    >
      {children}
    </button>
  );
}

type ButtonLinkProps = EstiloBoton & Omit<ComponentProps<typeof Link>, 'className' | 'children'>;

/** Mismo aspecto que `Button`, pero navega: usa `next/link`. */
export function ButtonLink({
  variante,
  tamano,
  ancho,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link {...props} className={clases({ variante, tamano, ancho, className, children })}>
      {children}
    </Link>
  );
}

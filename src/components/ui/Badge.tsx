import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type TonoBadge = 'neutro' | 'marea' | 'espuma' | 'coral' | 'hielo';

const TONOS: Record<TonoBadge, string> = {
  neutro: 'bg-hielo text-tinta-suave border-borde',
  marea: 'bg-marea text-white border-marea',
  espuma: 'bg-espuma text-marea border-espuma',
  coral: 'bg-coral text-white border-coral',
  hielo: 'bg-white text-marea border-borde',
};

interface BadgeProps {
  tono?: TonoBadge;
  className?: string;
  children: ReactNode;
}

export function Badge({ tono = 'neutro', className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        TONOS[tono],
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * Origen del producto. Regla 3: la lonja es el eje de la propuesta de valor y
 * aparece en TODA tarjeta o ficha de producto, nunca como dato opcional.
 */
export function LonjaBadge({
  lonja,
  zona,
  className,
}: {
  lonja: string;
  zona?: string;
  className?: string;
}) {
  return (
    <Badge tono="espuma" className={className}>
      <span aria-hidden>⚓</span>
      <span>{zona ? `${lonja} · ${zona}` : lonja}</span>
    </Badge>
  );
}

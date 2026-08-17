import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** `false` para controlar el padding desde fuera (p. ej. tablas o imágenes a sangre). */
  padding?: boolean;
  children: ReactNode;
}

export function Card({ padding = true, className, children, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={cn(
        'rounded-2xl border border-borde bg-white shadow-sm',
        padding && 'p-4',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardTitulo({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={cn('font-display text-lg font-semibold text-tinta', className)}>{children}</h2>
  );
}

export function CardSubtitulo({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <p className={cn('text-sm text-tinta-suave', className)}>{children}</p>;
}

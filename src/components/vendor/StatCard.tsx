import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Card } from '@/components/ui';

/** Tarjeta de KPI del panel de ventas: cifra grande + contexto breve. */
export function StatCard({
  etiqueta,
  valor,
  detalle,
  icono,
  className,
}: {
  etiqueta: string;
  valor: ReactNode;
  detalle?: string;
  icono?: string;
  className?: string;
}) {
  return (
    <Card className={cn('flex flex-col gap-1', className)}>
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-tinta-suave">
        {icono && <span aria-hidden>{icono}</span>}
        {etiqueta}
      </p>
      <p className="font-display text-3xl font-semibold tabular-nums text-marea">{valor}</p>
      {detalle && <p className="text-xs text-tinta-suave">{detalle}</p>}
    </Card>
  );
}

import { Card, CardTitulo } from '@/components/ui';
import { cn } from '@/lib/cn';
import { eur } from '@/lib/format';
import type { ResumenCarrito } from '@/lib/types';

/**
 * Resumen económico del carrito/checkout. Los importes llegan ya calculados
 * desde `useResumenCarrito` (lib/pricing + src/data/config): aquí solo se pintan.
 */
export function CheckoutSummary({
  resumen,
  className,
}: {
  resumen: ResumenCarrito;
  className?: string;
}) {
  return (
    <Card className={cn('flex flex-col gap-2', className)}>
      <CardTitulo>Resumen</CardTitulo>

      <dl className="flex flex-col gap-1.5 text-sm">
        <div className="flex justify-between gap-2">
          <dt className="text-tinta-suave">
            Subtotal ({resumen.numArticulos} {resumen.numArticulos === 1 ? 'artículo' : 'artículos'})
          </dt>
          <dd className="font-semibold text-tinta">{eur(resumen.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-tinta-suave">Gastos de envío</dt>
          <dd className="font-semibold text-tinta">
            {resumen.gastosEnvio === 0 ? 'Gratis' : eur(resumen.gastosEnvio)}
          </dd>
        </div>
        <div className="flex justify-between gap-2 border-t border-borde pt-2 text-base">
          <dt className="font-semibold text-tinta">Total</dt>
          <dd className="font-display text-lg font-semibold text-marea">{eur(resumen.total)}</dd>
        </div>
      </dl>

      {resumen.faltaParaEnvioGratis > 0 && (
        <p className="rounded-xl bg-espuma px-3 py-2 text-xs font-semibold text-marea">
          Te faltan {eur(resumen.faltaParaEnvioGratis)} para el envío gratis.
        </p>
      )}
    </Card>
  );
}

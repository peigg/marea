'use client';

import { ACCION_AVANCE } from '@/lib/estados';
import { cantidadConUnidad, eur, fechaHora } from '@/lib/format';
import { useMareaStore } from '@/lib/store';
import type { Pedido } from '@/lib/types';
import { Button, Card, StatusBadge } from '@/components/ui';

/**
 * Pedido entrante del panel vendedor. Cada estado ofrece SOLO su acción de
 * avance (`ACCION_AVANCE`); un pedido entregado no ofrece ninguna (regla 4).
 */
export function OrderRow({ pedido }: { pedido: Pedido }) {
  const advanceOrder = useMareaStore((s) => s.advanceOrder);
  const accion = ACCION_AVANCE[pedido.estado];

  return (
    <Card className="flex flex-col gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-semibold text-tinta">{pedido.id}</p>
          <StatusBadge estado={pedido.estado} />
        </div>
        <p className="text-sm text-tinta-suave">Recibido el {fechaHora(pedido.creadoEl)}</p>
      </header>

      <ul className="flex flex-col divide-y divide-borde rounded-xl border border-borde">
        {pedido.lineas.map((linea) => (
          <li
            key={linea.productoId}
            className="flex items-baseline justify-between gap-3 px-3 py-2 text-sm"
          >
            <span className="text-tinta">
              <span className="font-semibold">{linea.nombreComercial}</span>{' '}
              <span className="text-tinta-suave">
                · {cantidadConUnidad(linea.cantidad, linea.unidad)} × {eur(linea.precioUnitario)}
              </span>
            </span>
            <span className="font-semibold tabular-nums text-tinta">{eur(linea.subtotal)}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <dl className="flex flex-col gap-1 text-sm text-tinta-suave">
          <div className="flex gap-2">
            <dt aria-hidden>🕐</dt>
            <dt className="sr-only">Franja de entrega</dt>
            <dd>{pedido.franjaHoraria}</dd>
          </div>
          <div className="flex gap-2">
            <dt aria-hidden>📍</dt>
            <dt className="sr-only">Dirección de entrega</dt>
            <dd>
              {pedido.direccionEntrega.calle}, {pedido.direccionEntrega.ciudad} (
              {pedido.direccionEntrega.provincia})
            </dd>
          </div>
        </dl>

        <div className="flex flex-col items-end gap-1 text-sm">
          <p className="text-tinta-suave">
            Subtotal {eur(pedido.subtotal)} · Envío{' '}
            {pedido.gastosEnvio === 0 ? 'gratis' : eur(pedido.gastosEnvio)}
          </p>
          <p className="text-lg font-semibold tabular-nums text-tinta">
            Total {eur(pedido.total)}
          </p>
        </div>
      </div>

      <footer className="flex items-center justify-end border-t border-borde pt-3">
        {accion ? (
          <Button onClick={() => advanceOrder(pedido.id)}>{accion}</Button>
        ) : (
          <p className="text-sm font-semibold text-estado-entregado">
            ✓ Pedido entregado, sin acciones pendientes
          </p>
        )}
      </footer>
    </Card>
  );
}

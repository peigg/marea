'use client';

import { useMemo } from 'react';
import { eur, fechaCorta, numero, porcentaje } from '@/lib/format';
import { calcularLiquidacion, redondear2 } from '@/lib/pricing';
import { useHydrated } from '@/lib/useHydrated';
import {
  useMareaStore,
  usePedidosDeVendedor,
  useValoracionesDeVendedor,
  useVendedorActivo,
} from '@/lib/store';
import type { Pago } from '@/lib/types';
import { Badge, Card, CardTitulo, EmptyState, Stars, StatusBadge } from '@/components/ui';
import type { TonoBadge } from '@/components/ui';
import { StatCard } from '@/components/vendor/StatCard';

/** Etiqueta y tono del estado del pago simulado asociado a cada pedido. */
const ESTADO_PAGO: Record<Pago['estado'], { texto: string; tono: TonoBadge }> = {
  pagado: { texto: 'Cobrado al cliente', tono: 'neutro' },
  pendiente_liquidacion: { texto: 'Liquidación pendiente', tono: 'hielo' },
  liquidado: { texto: 'Liquidado', tono: 'espuma' },
};

function EsqueletoVentas() {
  return (
    <div aria-hidden className="flex animate-pulse flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Card key={i} className="space-y-2">
            <div className="h-3 w-2/3 rounded bg-espuma" />
            <div className="h-8 w-1/2 rounded bg-hielo" />
          </Card>
        ))}
      </div>
      <Card className="h-64">
        <div className="h-full rounded-xl bg-hielo" />
      </Card>
    </div>
  );
}

export default function VentasPage() {
  const hidratado = useHydrated();
  const vendedor = useVendedorActivo();
  const pedidos = usePedidosDeVendedor(vendedor.id);
  const pagos = useMareaStore((s) => s.pagos);
  const valoraciones = useValoracionesDeVendedor(vendedor.id);

  const filas = useMemo(
    () =>
      [...pedidos]
        .sort((a, b) => b.creadoEl.localeCompare(a.creadoEl))
        .map((pedido) => {
          const pago = pagos.find((p) => p.pedidoId === pedido.id);
          return {
            pedido,
            pago,
            liquidacion:
              pago?.liquidacionVendedor ??
              calcularLiquidacion(pedido.total, pedido.comisionImporte),
          };
        }),
    [pedidos, pagos],
  );

  const kpis = useMemo(() => {
    const ventasTotales = redondear2(filas.reduce((acc, f) => acc + f.pedido.total, 0));
    const comisionTotal = redondear2(
      filas.reduce((acc, f) => acc + f.pedido.comisionImporte, 0),
    );
    const liquidacionTotal = redondear2(filas.reduce((acc, f) => acc + f.liquidacion, 0));
    const mediaValoraciones = valoraciones.length
      ? valoraciones.reduce((acc, v) => acc + v.puntuacion, 0) / valoraciones.length
      : null;
    return {
      ventasTotales,
      comisionTotal,
      liquidacionTotal,
      ticketMedio: filas.length ? redondear2(ventasTotales / filas.length) : 0,
      mediaValoraciones,
    };
  }, [filas, valoraciones]);

  const valoracionesOrdenadas = useMemo(
    () => [...valoraciones].sort((a, b) => b.fecha.localeCompare(a.fecha)),
    [valoraciones],
  );

  return (
    <>
      <header>
        <h1 className="font-display text-3xl font-semibold text-tinta">Panel de ventas</h1>
        <p className="mt-1 text-sm text-tinta-suave">
          Histórico de pedidos, comisiones y liquidaciones de {vendedor.nombre}.
        </p>
      </header>

      {!hidratado ? (
        <EsqueletoVentas />
      ) : filas.length === 0 ? (
        <EmptyState
          icono="📈"
          titulo="Aún no hay ventas"
          descripcion="Cuando recibas pedidos verás aquí sus totales, comisiones y liquidaciones."
        />
      ) : (
        <>
          <section aria-label="Resumen" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icono="💶"
              etiqueta="Ventas totales"
              valor={eur(kpis.ventasTotales)}
              detalle={`Liquidación neta acumulada: ${eur(kpis.liquidacionTotal)}`}
            />
            <StatCard
              icono="📦"
              etiqueta="Pedidos"
              valor={numero(filas.length)}
              detalle="Incluye los creados durante la demo"
            />
            <StatCard icono="🧾" etiqueta="Ticket medio" valor={eur(kpis.ticketMedio)} />
            <StatCard
              icono="⭐"
              etiqueta="Valoración media"
              valor={
                kpis.mediaValoraciones === null ? '—' : numero(redondear2(kpis.mediaValoraciones))
              }
              detalle={
                valoraciones.length
                  ? `Sobre ${numero(valoraciones.length)} valoraciones en el panel`
                  : 'Todavía sin valoraciones'
              }
            />
          </section>

          <Card padding={false} className="overflow-x-auto">
            <div className="border-b border-borde px-4 py-3">
              <CardTitulo>Histórico y liquidaciones</CardTitulo>
            </div>
            <table className="w-full min-w-[54rem] text-left text-sm">
              <thead>
                <tr className="border-b border-borde text-xs font-semibold uppercase tracking-wide text-tinta-suave">
                  <th scope="col" className="px-4 py-3">Pedido</th>
                  <th scope="col" className="px-4 py-3">Fecha</th>
                  <th scope="col" className="px-4 py-3">Estado</th>
                  <th scope="col" className="px-4 py-3 text-right">Total</th>
                  <th scope="col" className="px-4 py-3 text-right">Comisión</th>
                  <th scope="col" className="px-4 py-3 text-right">Liquidación neta</th>
                  <th scope="col" className="px-4 py-3">Pago</th>
                </tr>
              </thead>
              <tbody>
                {filas.map(({ pedido, pago, liquidacion }) => (
                  <tr key={pedido.id} className="border-b border-borde last:border-b-0">
                    <td className="px-4 py-3 font-semibold text-tinta">{pedido.id}</td>
                    <td className="px-4 py-3 text-tinta-suave">{fechaCorta(pedido.creadoEl)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge estado={pedido.estado} />
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-tinta">
                      {eur(pedido.total)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-tinta-suave">
                      {porcentaje(pedido.comisionPct)} · {eur(pedido.comisionImporte)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-marea">
                      {eur(liquidacion)}
                    </td>
                    <td className="px-4 py-3">
                      {pago ? (
                        <Badge tono={ESTADO_PAGO[pago.estado].tono}>
                          {ESTADO_PAGO[pago.estado].texto}
                        </Badge>
                      ) : (
                        <span className="text-tinta-suave">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-borde bg-hielo/60 font-semibold text-tinta">
                  <td className="px-4 py-3" colSpan={3}>
                    Total ({numero(filas.length)} pedidos)
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{eur(kpis.ventasTotales)}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-tinta-suave">
                    {eur(kpis.comisionTotal)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-marea">
                    {eur(kpis.liquidacionTotal)}
                  </td>
                  <td className="px-4 py-3" />
                </tr>
              </tfoot>
            </table>
          </Card>

          <section aria-labelledby="valoraciones-recibidas" className="flex flex-col gap-4">
            <h2
              id="valoraciones-recibidas"
              className="font-display text-xl font-semibold text-tinta"
            >
              Valoraciones recibidas
            </h2>
            {valoracionesOrdenadas.length === 0 ? (
              <p className="text-sm text-tinta-suave">
                Todavía no has recibido valoraciones en la demo.
              </p>
            ) : (
              <div className="grid gap-4 lg:grid-cols-2">
                {valoracionesOrdenadas.map((valoracion) => (
                  <Card key={valoracion.id} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                      <Stars puntuacion={valoracion.puntuacion} tamano="sm" mostrarNumero />
                      <p className="text-xs text-tinta-suave">
                        {fechaCorta(valoracion.fecha)} · {valoracion.pedidoId}
                      </p>
                    </div>
                    <p className="text-sm text-tinta">“{valoracion.comentario}”</p>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}

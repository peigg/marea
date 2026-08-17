'use client';

import { useMemo } from 'react';
import { useHydrated } from '@/lib/useHydrated';
import { usePedidosDeVendedor, useVendedorActivo } from '@/lib/store';
import { Card, EmptyState } from '@/components/ui';
import { OrderRow } from '@/components/vendor/OrderRow';

function EsqueletoPedidos() {
  return (
    <div aria-hidden className="flex animate-pulse flex-col gap-4">
      {[0, 1].map((i) => (
        <Card key={i} className="space-y-3">
          <div className="h-4 w-1/3 rounded bg-espuma" />
          <div className="h-16 rounded-xl bg-hielo" />
          <div className="h-9 w-48 self-end rounded-full bg-espuma" />
        </Card>
      ))}
    </div>
  );
}

export default function PedidosPage() {
  const hidratado = useHydrated();
  const vendedor = useVendedorActivo();
  const pedidos = usePedidosDeVendedor(vendedor.id);

  const { enCurso, entregados } = useMemo(() => {
    const ordenados = [...pedidos].sort((a, b) => b.creadoEl.localeCompare(a.creadoEl));
    return {
      enCurso: ordenados.filter((p) => p.estado !== 'entregado'),
      entregados: ordenados.filter((p) => p.estado === 'entregado'),
    };
  }, [pedidos]);

  return (
    <>
      <header>
        <h1 className="font-display text-3xl font-semibold text-tinta">Pedidos</h1>
        <p className="mt-1 text-sm text-tinta-suave">
          {hidratado
            ? `${enCurso.length} en curso y ${entregados.length} entregados. Los pedidos nuevos de la superficie comprador aparecen aquí.`
            : 'Cargando los pedidos…'}
        </p>
      </header>

      {!hidratado ? (
        <EsqueletoPedidos />
      ) : pedidos.length === 0 ? (
        <EmptyState
          icono="📦"
          titulo="Sin pedidos todavía"
          descripcion="Cuando un comprador confirme un pedido con tus productos, lo verás aquí para prepararlo."
        />
      ) : (
        <>
          <section aria-labelledby="pedidos-en-curso" className="flex flex-col gap-4">
            <h2
              id="pedidos-en-curso"
              className="font-display text-xl font-semibold text-tinta"
            >
              En curso
            </h2>
            {enCurso.length === 0 ? (
              <p className="text-sm text-tinta-suave">
                Nada pendiente: todos tus pedidos están entregados.
              </p>
            ) : (
              enCurso.map((pedido) => <OrderRow key={pedido.id} pedido={pedido} />)
            )}
          </section>

          {entregados.length > 0 && (
            <section aria-labelledby="pedidos-entregados" className="flex flex-col gap-4">
              <h2
                id="pedidos-entregados"
                className="font-display text-xl font-semibold text-tinta"
              >
                Entregados
              </h2>
              {entregados.map((pedido) => (
                <OrderRow key={pedido.id} pedido={pedido} />
              ))}
            </section>
          )}
        </>
      )}
    </>
  );
}

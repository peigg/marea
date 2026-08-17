'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { SkeletonLista } from '@/components/buyer';
import { Button, ButtonLink, EmptyState, Modal, StatusBadge } from '@/components/ui';
import { vendedorPorId } from '@/data';
import { eur, fechaCorta } from '@/lib/format';
import { useMareaStore } from '@/lib/store';
import { useHydrated } from '@/lib/useHydrated';
import type { Pedido } from '@/lib/types';

/**
 * Pedidos del comprador (C9, C11): activos arriba, historial (entregados) con
 * botón de recompra que rellena el carrito con productos del mismo vendedor.
 */

function TarjetaPedido({ pedido, pie }: { pedido: Pedido; pie?: React.ReactNode }) {
  const vendedor = vendedorPorId(pedido.vendedorId);
  const numArticulos = pedido.lineas.reduce((acc, l) => acc + l.cantidad, 0);

  return (
    <article className="rounded-2xl border border-borde bg-white shadow-sm">
      <Link
        href={`/pedidos/${pedido.id}`}
        className="flex flex-col gap-1.5 p-4 transition-colors hover:bg-hielo"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-tinta">{pedido.id}</span>
          <StatusBadge estado={pedido.estado} />
        </div>
        <p className="text-sm text-tinta-suave">
          {vendedor ? `${vendedor.nombre} · ` : ''}
          {fechaCorta(pedido.creadoEl)}
        </p>
        <p className="flex justify-between gap-2 text-sm">
          <span className="text-tinta-suave">
            {numArticulos} {numArticulos === 1 ? 'artículo' : 'artículos'}
          </span>
          <span className="font-semibold text-marea">{eur(pedido.total)}</span>
        </p>
      </Link>
      {pie && <div className="border-t border-borde p-3">{pie}</div>}
    </article>
  );
}

export default function PedidosPage() {
  const router = useRouter();
  const hidratado = useHydrated();
  const pedidos = useMareaStore((s) => s.pedidos);
  const numLineasCarrito = useMareaStore((s) => s.lineas.length);
  const recomprar = useMareaStore((s) => s.recomprar);

  const [recomprando, setRecomprando] = useState<string | null>(null);
  const [errorRecompra, setErrorRecompra] = useState<string | null>(null);

  const ordenados = [...pedidos].sort(
    (a, b) => new Date(b.creadoEl).getTime() - new Date(a.creadoEl).getTime(),
  );
  const activos = ordenados.filter((p) => p.estado !== 'entregado');
  const entregados = ordenados.filter((p) => p.estado === 'entregado');

  const ejecutarRecompra = (pedidoId: string) => {
    setRecomprando(null);
    const resultado = recomprar(pedidoId);
    if (resultado.ok) {
      router.push('/carrito');
    } else {
      setErrorRecompra(
        'Ninguno de los productos de aquel pedido está disponible hoy. Echa un vistazo al catálogo del vendedor.',
      );
    }
  };

  const pedirRecompra = (pedidoId: string) => {
    if (numLineasCarrito > 0) {
      setRecomprando(pedidoId);
    } else {
      ejecutarRecompra(pedidoId);
    }
  };

  if (!hidratado) {
    return (
      <div className="flex flex-col gap-4" aria-busy>
        <h1 className="font-display text-2xl font-semibold text-tinta">Pedidos</h1>
        <SkeletonLista filas={4} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-2xl font-semibold text-tinta">Pedidos</h1>

      <section className="flex flex-col gap-3" aria-label="Pedidos en curso">
        <h2 className="font-display text-lg font-semibold text-tinta">En curso</h2>
        {activos.length === 0 ? (
          <EmptyState
            icono="📦"
            titulo="Ningún pedido en curso"
            descripcion="Cuando hagas un pedido, aquí verás cómo avanza hasta tu mesa."
            accion={<ButtonLink href="/buscar">Ir a buscar</ButtonLink>}
          />
        ) : (
          activos.map((pedido) => <TarjetaPedido key={pedido.id} pedido={pedido} />)
        )}
      </section>

      <section className="flex flex-col gap-3" aria-label="Historial de pedidos">
        <h2 className="font-display text-lg font-semibold text-tinta">Historial</h2>
        {entregados.length === 0 ? (
          <p className="text-sm text-tinta-suave">Todavía no hay pedidos entregados.</p>
        ) : (
          entregados.map((pedido) => (
            <TarjetaPedido
              key={pedido.id}
              pedido={pedido}
              pie={
                <Button
                  variante="fantasma"
                  tamano="sm"
                  ancho
                  onClick={() => pedirRecompra(pedido.id)}
                >
                  🔁 Volver a pedir
                </Button>
              }
            />
          ))
        )}
      </section>

      <Modal
        abierto={recomprando !== null}
        onCerrar={() => setRecomprando(null)}
        titulo="¿Sustituir el carrito?"
        descripcion="Ya llevas artículos en el carrito. La recompra lo vaciará y lo llenará con los productos de aquel pedido."
        acciones={
          <>
            <Button variante="fantasma" onClick={() => setRecomprando(null)}>
              Cancelar
            </Button>
            <Button onClick={() => recomprando && ejecutarRecompra(recomprando)}>
              Sustituir y recomprar
            </Button>
          </>
        }
      />

      <Modal
        abierto={errorRecompra !== null}
        onCerrar={() => setErrorRecompra(null)}
        titulo="Hoy no puede ser"
        descripcion={errorRecompra ?? undefined}
        acciones={
          <Button variante="fantasma" onClick={() => setErrorRecompra(null)}>
            Entendido
          </Button>
        }
      />
    </div>
  );
}

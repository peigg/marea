'use client';

import Link from 'next/link';
import { use } from 'react';
import { ReviewForm, Skeleton } from '@/components/buyer';
import {
  Button,
  ButtonLink,
  Card,
  CardTitulo,
  EmptyState,
  LonjaBadge,
  Stars,
  StatusBadge,
  StatusTimeline,
} from '@/components/ui';
import { vendedorPorId } from '@/data';
import { cantidadConUnidad, eur, fechaCorta } from '@/lib/format';
import { useMareaStore, usePedido } from '@/lib/store';
import { useHydrated } from '@/lib/useHydrated';

/**
 * Seguimiento de un pedido (C9, C10): timeline de 4 estados con fechas reales,
 * control discreto de simulación de avance (demo) y valoración si está entregado.
 */
export default function PedidoDetallePage(props: PageProps<'/pedidos/[id]'>) {
  const { id } = use(props.params);
  const idPedido = decodeURIComponent(id);
  const hidratado = useHydrated();
  const pedido = usePedido(idPedido);
  const advanceOrder = useMareaStore((s) => s.advanceOrder);
  const valoracion = useMareaStore((s) =>
    s.valoraciones.find((v) => v.pedidoId === idPedido),
  );

  if (!hidratado) {
    return (
      <div className="flex flex-col gap-4" aria-busy>
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!pedido) {
    return (
      <EmptyState
        icono="📦"
        titulo="Pedido no encontrado"
        descripcion="No encontramos ese pedido en esta demo."
        accion={<ButtonLink href="/pedidos">Ver mis pedidos</ButtonLink>}
      />
    );
  }

  const vendedor = vendedorPorId(pedido.vendedorId);

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1.5">
        <Link href="/pedidos" className="text-sm font-semibold text-marea hover:underline">
          ← Mis pedidos
        </Link>
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-display text-2xl font-semibold text-tinta">{pedido.id}</h1>
          <StatusBadge estado={pedido.estado} />
        </div>
        <p className="text-sm text-tinta-suave">Hecho el {fechaCorta(pedido.creadoEl)}</p>
      </header>

      <Card className="flex flex-col gap-3">
        <CardTitulo>Seguimiento</CardTitulo>
        <StatusTimeline estado={pedido.estado} historial={pedido.historialEstados} />
        {pedido.estado !== 'entregado' && (
          <Button
            variante="fantasma"
            tamano="sm"
            className="self-start"
            onClick={() => advanceOrder(pedido.id)}
          >
            ▸ Simular avance (demo)
          </Button>
        )}
      </Card>

      {vendedor && (
        <Card className="flex flex-col gap-1.5 text-sm">
          <CardTitulo>Vendedor</CardTitulo>
          <Link
            href={`/vendedor/${vendedor.id}`}
            className="font-semibold text-marea underline-offset-2 hover:underline"
          >
            {vendedor.nombre}
          </Link>
          <LonjaBadge lonja={vendedor.lonja} zona={vendedor.zona} className="self-start" />
        </Card>
      )}

      <Card className="flex flex-col gap-2">
        <CardTitulo>Artículos</CardTitulo>
        <ul className="flex flex-col gap-1.5 text-sm">
          {pedido.lineas.map((linea) => (
            <li key={linea.productoId} className="flex justify-between gap-2">
              <span className="text-tinta">
                {linea.nombreComercial}{' '}
                <span className="text-tinta-suave">
                  × {cantidadConUnidad(linea.cantidad, linea.unidad)}
                </span>
              </span>
              <span className="font-semibold text-tinta">{eur(linea.subtotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-1 border-t border-borde pt-2 text-sm">
          <div className="flex justify-between gap-2">
            <dt className="text-tinta-suave">Subtotal</dt>
            <dd className="font-semibold text-tinta">{eur(pedido.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-tinta-suave">Gastos de envío</dt>
            <dd className="font-semibold text-tinta">
              {pedido.gastosEnvio === 0 ? 'Gratis' : eur(pedido.gastosEnvio)}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="font-semibold text-tinta">Total</dt>
            <dd className="font-display text-lg font-semibold text-marea">{eur(pedido.total)}</dd>
          </div>
        </dl>
      </Card>

      <Card className="flex flex-col gap-1 text-sm">
        <CardTitulo>Entrega</CardTitulo>
        <p className="font-semibold text-tinta">{pedido.franjaHoraria}</p>
        <p className="text-tinta-suave">
          {pedido.direccionEntrega.calle} · {pedido.direccionEntrega.cp}{' '}
          {pedido.direccionEntrega.ciudad} ({pedido.direccionEntrega.provincia})
        </p>
      </Card>

      {pedido.estado === 'entregado' &&
        (valoracion ? (
          <Card className="flex flex-col gap-1.5">
            <CardTitulo>Tu valoración</CardTitulo>
            <div className="flex items-center justify-between gap-2">
              <Stars puntuacion={valoracion.puntuacion} tamano="sm" />
              <span className="text-xs text-tinta-suave">{fechaCorta(valoracion.fecha)}</span>
            </div>
            <p className="text-sm text-tinta">{valoracion.comentario}</p>
          </Card>
        ) : (
          <ReviewForm pedidoId={pedido.id} />
        ))}
    </div>
  );
}

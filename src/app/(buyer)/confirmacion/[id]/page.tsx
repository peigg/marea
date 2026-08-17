'use client';

import { use } from 'react';
import { Skeleton } from '@/components/buyer';
import {
  ButtonLink,
  Card,
  CardTitulo,
  EmptyState,
  StatusBadge,
} from '@/components/ui';
import { VENDEDOR_DEMO_ID, vendedorPorId } from '@/data';
import { cantidadConUnidad, eur, fechaCorta } from '@/lib/format';
import { usePedido } from '@/lib/store';
import { useHydrated } from '@/lib/useHydrated';

/** Confirmación del pedido recién creado (C8): identificador y estado a la vista. */
export default function ConfirmacionPage(props: PageProps<'/confirmacion/[id]'>) {
  const { id } = use(props.params);
  const hidratado = useHydrated();
  const pedido = usePedido(decodeURIComponent(id));

  if (!hidratado) {
    return (
      <div className="flex flex-col gap-4" aria-busy>
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-48 w-full" />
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
      <header className="flex flex-col items-center gap-2 rounded-2xl bg-espuma px-4 py-8 text-center">
        <span aria-hidden className="text-5xl">
          ✅
        </span>
        <h1 className="font-display text-2xl font-semibold text-tinta">¡Pedido confirmado!</h1>
        <p className="text-sm text-tinta-suave">
          Pedido <span className="font-semibold text-tinta">{pedido.id}</span> ·{' '}
          {fechaCorta(pedido.creadoEl)}
        </p>
        <StatusBadge estado={pedido.estado} />
        {vendedor && (
          <p className="text-sm text-tinta-suave">
            {vendedor.nombre} ya está avisado en {vendedor.lonja}.
          </p>
        )}
      </header>

      <Card className="flex flex-col gap-2">
        <CardTitulo>Tu pedido</CardTitulo>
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
          {pedido.direccionEntrega.ciudad}
        </p>
      </Card>

      <ButtonLink href={`/pedidos/${pedido.id}`} ancho>
        Seguir mi pedido
      </ButtonLink>
      {pedido.vendedorId === VENDEDOR_DEMO_ID && (
        // Puente del guion de la demo: el pedido acaba de entrar en el panel del
        // vendedor simulado, así que se puede enseñar la otra superficie sin salir.
        <ButtonLink href="/vendor/pedidos" variante="fantasma" ancho>
          Ver cómo lo recibe el vendedor →
        </ButtonLink>
      )}
      <ButtonLink href="/inicio" variante="fantasma" ancho>
        Volver al inicio
      </ButtonLink>
    </div>
  );
}

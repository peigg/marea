'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CheckoutSummary, SkeletonLista } from '@/components/buyer';
import { Badge, Button, ButtonLink, Card, CardTitulo, EmptyState } from '@/components/ui';
import { FRANJAS_HORARIAS, USUARIO, direccionPredeterminada } from '@/data';
import { cn } from '@/lib/cn';
import { eur } from '@/lib/format';
import { useMareaStore, useResumenCarrito } from '@/lib/store';
import { useHydrated } from '@/lib/useHydrated';

/**
 * Checkout (C7, C8): dirección del usuario mock + franja horaria (de config,
 * regla 2) + pago simulado. `checkout()` crea el pedido 'confirmado', descuenta
 * stock y vacía el carrito; aquí solo navegamos a la confirmación.
 */
export default function CheckoutPage() {
  const router = useRouter();
  const hidratado = useHydrated();
  const resumen = useResumenCarrito();
  const checkout = useMareaStore((s) => s.checkout);

  const [direccionId, setDireccionId] = useState(direccionPredeterminada().id);
  const [franja, setFranja] = useState<string>(FRANJAS_HORARIAS[0]);
  const [pagando, setPagando] = useState(false);

  if (!hidratado) {
    return (
      <div className="flex flex-col gap-4" aria-busy>
        <h1 className="font-display text-2xl font-semibold text-tinta">Checkout</h1>
        <SkeletonLista filas={3} />
      </div>
    );
  }

  if (resumen.lineas.length === 0 && !pagando) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="font-display text-2xl font-semibold text-tinta">Checkout</h1>
        <EmptyState
          icono="🛒"
          titulo="No hay nada que pagar"
          descripcion="Tu carrito está vacío. Añade algo del día antes de pasar por caja."
          accion={<ButtonLink href="/buscar">Ir a buscar</ButtonLink>}
        />
      </div>
    );
  }

  const pagar = () => {
    setPagando(true);
    const pedido = checkout(direccionId, franja);
    if (pedido) {
      router.push(`/confirmacion/${pedido.id}`);
    } else {
      setPagando(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-2xl font-semibold text-tinta">Checkout</h1>

      <Card className="flex flex-col gap-3">
        <CardTitulo>Dirección de entrega</CardTitulo>
        <div role="radiogroup" aria-label="Dirección de entrega" className="flex flex-col gap-2">
          {USUARIO.direcciones.map((direccion) => {
            const activa = direccion.id === direccionId;
            return (
              <button
                key={direccion.id}
                type="button"
                role="radio"
                aria-checked={activa}
                onClick={() => setDireccionId(direccion.id)}
                className={cn(
                  'cursor-pointer rounded-xl border p-3 text-left text-sm transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marea',
                  activa ? 'border-marea bg-espuma' : 'border-borde bg-white hover:border-marea',
                )}
              >
                <span className="flex items-center gap-2 font-semibold text-tinta">
                  {direccion.etiqueta}
                  {direccion.predeterminada && <Badge tono="hielo">Predeterminada</Badge>}
                </span>
                <span className="mt-0.5 block text-tinta-suave">
                  {direccion.calle} · {direccion.cp} {direccion.ciudad} ({direccion.provincia})
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <CardTitulo>Franja de entrega</CardTitulo>
        <div role="radiogroup" aria-label="Franja de entrega" className="flex flex-col gap-2">
          {FRANJAS_HORARIAS.map((opcion) => {
            const activa = opcion === franja;
            return (
              <button
                key={opcion}
                type="button"
                role="radio"
                aria-checked={activa}
                onClick={() => setFranja(opcion)}
                className={cn(
                  'cursor-pointer rounded-xl border p-3 text-left text-sm font-semibold transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marea',
                  activa
                    ? 'border-marea bg-espuma text-tinta'
                    : 'border-borde bg-white text-tinta-suave hover:border-marea',
                )}
              >
                {opcion}
              </button>
            );
          })}
        </div>
      </Card>

      <Card className="flex flex-col gap-2">
        <CardTitulo>Pago</CardTitulo>
        <p className="flex items-center justify-between text-sm">
          <span className="font-semibold text-tinta">
            <span aria-hidden>💳</span> {USUARIO.metodoPago.etiqueta}
          </span>
          <Badge tono="hielo">Simulado</Badge>
        </p>
        <p className="text-xs text-tinta-suave">
          Esto es una demo: no se realiza ningún cargo real.
        </p>
      </Card>

      <CheckoutSummary resumen={resumen} />

      <Button ancho tamano="lg" onClick={pagar} disabled={pagando}>
        {pagando ? 'Procesando…' : `Pagar ${eur(resumen.total)}`}
      </Button>
    </div>
  );
}

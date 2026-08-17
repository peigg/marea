'use client';

import { useState } from 'react';
import { CartLineItem, CheckoutSummary, SkeletonLista } from '@/components/buyer';
import { Button, ButtonLink, EmptyState, LonjaBadge, Modal } from '@/components/ui';
import { useMareaStore, useResumenCarrito } from '@/lib/store';
import { useHydrated } from '@/lib/useHydrated';

/**
 * Carrito (C6, C7): todas las líneas son del mismo vendedor por construcción
 * (la regla vive en `addToCart`). Importes calculados por `useResumenCarrito`.
 */
export default function CarritoPage() {
  const hidratado = useHydrated();
  const resumen = useResumenCarrito();
  const clearCart = useMareaStore((s) => s.clearCart);
  const [confirmandoVaciado, setConfirmandoVaciado] = useState(false);

  if (!hidratado) {
    return (
      <div className="flex flex-col gap-4" aria-busy>
        <h1 className="font-display text-2xl font-semibold text-tinta">Carrito</h1>
        <SkeletonLista filas={3} />
      </div>
    );
  }

  if (resumen.lineas.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="font-display text-2xl font-semibold text-tinta">Carrito</h1>
        <EmptyState
          icono="🛒"
          titulo="Tu carrito está vacío"
          descripcion="Busca pescado y marisco del día y añádelo aquí."
          accion={<ButtonLink href="/buscar">Ir a buscar</ButtonLink>}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-semibold text-tinta">Carrito</h1>
        <Button variante="fantasma" tamano="sm" onClick={() => setConfirmandoVaciado(true)}>
          Vaciar
        </Button>
      </div>

      {resumen.vendedor && (
        <div className="flex flex-col gap-1.5 rounded-2xl bg-espuma p-3 text-sm">
          <p className="text-tinta">
            Estás comprando a{' '}
            <span className="font-semibold">{resumen.vendedor.nombre}</span>
          </p>
          <LonjaBadge
            lonja={resumen.vendedor.lonja}
            zona={resumen.vendedor.zona}
            className="self-start"
          />
        </div>
      )}

      <div className="flex flex-col gap-3">
        {resumen.lineas.map((linea) => (
          <CartLineItem key={linea.producto.id} linea={linea} />
        ))}
      </div>

      <CheckoutSummary resumen={resumen} />

      <ButtonLink href="/checkout" ancho tamano="lg">
        Tramitar pedido
      </ButtonLink>

      <Modal
        abierto={confirmandoVaciado}
        onCerrar={() => setConfirmandoVaciado(false)}
        titulo="¿Vaciar el carrito?"
        descripcion="Se quitarán todos los artículos. Esta acción no se puede deshacer."
        acciones={
          <>
            <Button variante="fantasma" onClick={() => setConfirmandoVaciado(false)}>
              Cancelar
            </Button>
            <Button
              variante="peligro"
              onClick={() => {
                clearCart();
                setConfirmandoVaciado(false);
              }}
            >
              Sí, vaciar
            </Button>
          </>
        }
      />
    </div>
  );
}

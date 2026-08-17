'use client';

import { useState } from 'react';
import { VENDEDOR_DEMO } from '@/data';
import { useHydrated } from '@/lib/useHydrated';
import { useMareaStore, useNumArticulosCarrito } from '@/lib/store';
import { Button, ButtonLink, Card, LonjaBadge, Modal } from '@/components/ui';

/**
 * Login simulado: elige superficie y arranca. También es el único sitio desde el
 * que se reinicia la demo al estado seed.
 */
export default function SelectorDeRol() {
  const hidratado = useHydrated();
  const setRol = useMareaStore((s) => s.setRol);
  const resetDemo = useMareaStore((s) => s.resetDemo);
  const numPedidos = useMareaStore((s) => s.pedidos.length);
  const numArticulos = useNumArticulosCarrito();
  const [confirmandoReinicio, setConfirmandoReinicio] = useState(false);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-10 px-5 py-14">
      <header className="text-center">
        <p className="font-display text-5xl font-semibold tracking-tight text-marea">MAREA</p>
        <p className="mt-2 text-lg text-tinta-suave">Del mar a tu mesa, con la lonja de origen.</p>
        <p className="mt-4 text-sm text-tinta-suave">
          Demo navegable con datos simulados. Elige por dónde quieres entrar.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <span aria-hidden className="text-3xl">
            🛒
          </span>
          <h2 className="font-display text-xl font-semibold">Comprador</h2>
          <p className="flex-1 text-sm text-tinta-suave">
            Compra pescado y marisco del día: busca por especie o por lonja, haz un pedido y sigue
            su entrega.
          </p>
          <ButtonLink href="/inicio" ancho onClick={() => setRol('comprador')}>
            Entrar como comprador
          </ButtonLink>
        </Card>

        <Card className="flex flex-col gap-3">
          <span aria-hidden className="text-3xl">
            🎣
          </span>
          <h2 className="font-display text-xl font-semibold">Panel vendedor</h2>
          <p className="text-sm text-tinta-suave">
            Gestiona catálogo, pedidos entrantes y liquidaciones como{' '}
            <strong className="font-semibold text-tinta">{VENDEDOR_DEMO.nombre}</strong>.
          </p>
          <LonjaBadge
            lonja={VENDEDOR_DEMO.lonja}
            zona={VENDEDOR_DEMO.zona}
            className="mb-1 self-start"
          />
          <ButtonLink
            href="/vendor"
            variante="secundario"
            ancho
            className="mt-auto"
            onClick={() => setRol('vendedor')}
          >
            Panel vendedor
          </ButtonLink>
        </Card>
      </div>

      <footer className="flex flex-col items-center gap-3 border-t border-borde pt-6 text-center">
        <p className="text-sm text-tinta-suave">
          {hidratado
            ? `Estado actual de la demo: ${numPedidos} pedidos y ${numArticulos} artículos en el carrito.`
            : 'Cargando el estado de la demo…'}
        </p>
        <Button variante="fantasma" tamano="sm" onClick={() => setConfirmandoReinicio(true)}>
          Reiniciar demo
        </Button>
      </footer>

      <Modal
        abierto={confirmandoReinicio}
        onCerrar={() => setConfirmandoReinicio(false)}
        titulo="¿Reiniciar la demo?"
        descripcion="Se borrarán los pedidos creados, el carrito y los cambios de catálogo. Volverás a los datos de partida."
        acciones={
          <>
            <Button variante="fantasma" onClick={() => setConfirmandoReinicio(false)}>
              Cancelar
            </Button>
            <Button
              variante="peligro"
              onClick={() => {
                resetDemo();
                setConfirmandoReinicio(false);
              }}
            >
              Sí, reiniciar
            </Button>
          </>
        }
      />
    </main>
  );
}

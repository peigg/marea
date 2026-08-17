'use client';

import Link from 'next/link';
import { use, useState } from 'react';
import { QuantityStepper, Skeleton } from '@/components/buyer';
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  EmptyState,
  LonjaBadge,
  Modal,
  ProductImage,
} from '@/components/ui';
import { vendedorPorId } from '@/data';
import {
  cantidadConUnidad,
  etiquetaCategoria,
  etiquetaPresentacion,
  eur,
  kg,
  precioPorUnidad,
} from '@/lib/format';
import { calcularSubtotalLinea } from '@/lib/pricing';
import { useMareaStore, useProducto } from '@/lib/store';
import { useHydrated } from '@/lib/useHydrated';

/**
 * Ficha de producto (C5): todos los datos del catálogo vivo + añadir al carrito.
 * El conflicto "un pedido, un vendedor" lo detecta el store (C6); aquí solo se
 * abre el modal con la opción de vaciar.
 */
export default function ProductoPage(props: PageProps<'/producto/[id]'>) {
  const { id } = use(props.params);
  const hidratado = useHydrated();
  const producto = useProducto(id);
  const addToCart = useMareaStore((s) => s.addToCart);
  const vaciarYAnadir = useMareaStore((s) => s.vaciarYAnadir);

  const [cantidad, setCantidad] = useState(1);
  const [conflictoCon, setConflictoCon] = useState<string | null>(null);
  const [anadido, setAnadido] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!hidratado) {
    return (
      <div className="flex flex-col gap-4" aria-busy>
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!producto) {
    return (
      <EmptyState
        icono="🐙"
        titulo="Este producto ya no está"
        descripcion="Puede que el vendedor lo haya retirado de la venta de hoy."
        accion={<ButtonLink href="/buscar">Volver a la búsqueda</ButtonLink>}
      />
    );
  }

  const vendedor = vendedorPorId(producto.vendedorId);
  const agotado = !producto.disponibleHoy || producto.stock <= 0;
  const vendedorActual = conflictoCon ? vendedorPorId(conflictoCon) : undefined;

  const anadir = () => {
    setError(null);
    const resultado = addToCart(producto.id, cantidad);
    if (resultado.ok) {
      setAnadido(true);
    } else if (resultado.motivo === 'vendedor_distinto') {
      setConflictoCon(resultado.vendedorActualId);
    } else if (resultado.motivo === 'sin_stock') {
      setError('No queda tanto stock de este producto hoy.');
    } else {
      setError('Este producto no está disponible hoy.');
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <ProductImage
        id={producto.id}
        categoria={producto.categoria}
        presentacion={producto.presentacion}
        nombre={producto.nombreComercial}
        tamano="lg"
      />

      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-1.5">
          <Badge tono="hielo">{etiquetaPresentacion(producto.presentacion)}</Badge>
          <Badge tono="neutro">{etiquetaCategoria(producto.categoria)}</Badge>
          {producto.etiquetaOferta && <Badge tono="coral">{producto.etiquetaOferta}</Badge>}
          {agotado && <Badge tono="neutro">Hoy no disponible</Badge>}
        </div>

        <h1 className="font-display text-2xl font-semibold text-tinta">
          {producto.nombreComercial}
        </h1>
        <p className="text-sm italic text-tinta-suave">{producto.nombreCientifico}</p>
        <LonjaBadge lonja={producto.lonjaOrigen} className="self-start" />
      </header>

      <Card className="flex flex-col gap-2 text-sm">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-display text-2xl font-semibold text-marea">
            {precioPorUnidad(producto.precio, producto.unidadVenta)}
          </span>
          {!agotado && (
            <span className="text-tinta-suave">
              Quedan {cantidadConUnidad(producto.stock, producto.unidadVenta)} hoy
            </span>
          )}
        </div>
        <p className="text-tinta-suave">{producto.formato}</p>
        {producto.unidadVenta !== 'kg' && (
          <p className="text-tinta-suave">Peso aproximado: {kg(producto.pesoAproxKg)} por {producto.unidadVenta}</p>
        )}
        {vendedor && (
          <p className="border-t border-borde pt-2 text-tinta-suave">
            Lo vende{' '}
            <Link
              href={`/vendedor/${vendedor.id}`}
              className="font-semibold text-marea underline-offset-2 hover:underline"
            >
              {vendedor.nombre}
            </Link>{' '}
            · {vendedor.zona}
          </p>
        )}
      </Card>

      {!agotado ? (
        <Card className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <QuantityStepper
              cantidad={cantidad}
              max={producto.stock}
              onCambio={setCantidad}
            />
            <p className="text-sm text-tinta-suave">
              Subtotal{' '}
              <span className="font-semibold text-tinta">
                {eur(calcularSubtotalLinea(producto.precio, cantidad))}
              </span>
            </p>
          </div>
          {error && <p className="text-sm font-semibold text-peligro">{error}</p>}
          <Button ancho onClick={anadir}>
            Añadir al carrito
          </Button>
        </Card>
      ) : (
        <EmptyState
          icono="🌅"
          titulo="Se acabó por hoy"
          descripcion="Este producto no sale en la venta de hoy. Vuelve mañana o mira otras lonjas."
          accion={
            <ButtonLink href="/buscar" variante="fantasma">
              Ver más productos
            </ButtonLink>
          }
        />
      )}

      <Modal
        abierto={conflictoCon !== null}
        onCerrar={() => setConflictoCon(null)}
        titulo="Un pedido, un vendedor"
        descripcion={
          vendedorActual
            ? `Tu carrito ya lleva productos de ${vendedorActual.nombre}. Para comprar a ${vendedor?.nombre ?? 'este vendedor'} hay que vaciarlo primero: cada pedido va con un único vendedor.`
            : 'Tu carrito lleva productos de otro vendedor. Cada pedido va con un único vendedor.'
        }
        acciones={
          <>
            <Button variante="fantasma" onClick={() => setConflictoCon(null)}>
              Cancelar
            </Button>
            <Button
              onClick={() => {
                const resultado = vaciarYAnadir(producto.id, cantidad);
                setConflictoCon(null);
                if (resultado.ok) setAnadido(true);
              }}
            >
              Vaciar y añadir
            </Button>
          </>
        }
      />

      <Modal
        abierto={anadido}
        onCerrar={() => setAnadido(false)}
        titulo="Añadido al carrito"
        descripcion={`${cantidadConUnidad(cantidad, producto.unidadVenta)} de ${producto.nombreComercial} en tu carrito.`}
        acciones={
          <>
            <Button variante="fantasma" onClick={() => setAnadido(false)}>
              Seguir comprando
            </Button>
            <ButtonLink href="/carrito">Ir al carrito</ButtonLink>
          </>
        }
      />
    </div>
  );
}

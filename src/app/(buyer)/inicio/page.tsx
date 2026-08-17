'use client';

import Link from 'next/link';
import { ProductCard, SkeletonLista } from '@/components/buyer';
import { USUARIO } from '@/data';
import { useMareaStore } from '@/lib/store';
import { useHydrated } from '@/lib/useHydrated';

/**
 * Inicio del comprador (C2): saludo, accesos a los dos buscadores y escaparate
 * de destacados y ofertas del catálogo vivo (por eso va tras `useHydrated`).
 */
export default function InicioPage() {
  const hidratado = useHydrated();
  const productos = useMareaStore((s) => s.productos);

  const nombrePila = USUARIO.nombre.split(' ')[0];
  const destacados = productos.filter((p) => p.destacado && p.disponibleHoy);
  const ofertas = productos.filter((p) => p.etiquetaOferta && p.disponibleHoy);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-sm text-tinta-suave">Hola, {nombrePila} 👋</p>
        <h1 className="font-display text-2xl font-semibold text-tinta">
          Del mar a tu mesa, hoy mismo
        </h1>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/buscar"
          className="flex flex-col gap-1 rounded-2xl bg-marea p-4 text-white shadow-sm transition-colors hover:bg-marea-hondo"
        >
          <span aria-hidden className="text-2xl">
            🐟
          </span>
          <span className="font-semibold">Buscar productos</span>
          <span className="text-xs text-white/80">Por especie, fresco o congelado</span>
        </Link>
        <Link
          href="/buscar?modo=proveedores"
          className="flex flex-col gap-1 rounded-2xl bg-espuma p-4 text-marea shadow-sm transition-colors hover:bg-borde"
        >
          <span aria-hidden className="text-2xl">
            ⚓
          </span>
          <span className="font-semibold">Por lonja y proveedor</span>
          <span className="text-xs text-marea/80">6 puntos de venta verificados</span>
        </Link>
      </div>

      <section className="flex flex-col gap-3" aria-label="Destacados de hoy">
        <h2 className="font-display text-lg font-semibold text-tinta">La lonja de hoy</h2>
        {hidratado ? (
          <div className="flex flex-col gap-3">
            {destacados.map((producto) => (
              <ProductCard key={producto.id} producto={producto} />
            ))}
          </div>
        ) : (
          <SkeletonLista filas={4} />
        )}
      </section>

      <section className="flex flex-col gap-3" aria-label="Ofertas">
        <h2 className="font-display text-lg font-semibold text-tinta">Ofertas de la semana</h2>
        {hidratado ? (
          <div className="flex flex-col gap-3">
            {ofertas.map((producto) => (
              <ProductCard key={producto.id} producto={producto} />
            ))}
          </div>
        ) : (
          <SkeletonLista filas={2} />
        )}
      </section>
    </div>
  );
}

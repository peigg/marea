'use client';

import { use } from 'react';
import { ProductCard, SkeletonLista } from '@/components/buyer';
import { Badge, ButtonLink, Card, EmptyState, LonjaBadge, Stars } from '@/components/ui';
import { vendedorPorId } from '@/data';
import { fechaCorta } from '@/lib/format';
import { useNotaVendedor, useProductosDeVendedor, useValoracionesDeVendedor } from '@/lib/store';
import { useHydrated } from '@/lib/useHydrated';

/**
 * Tienda del proveedor (C4): su ficha, su catálogo completo (solo el suyo) y
 * las últimas valoraciones recibidas (C10). Los datos del vendedor son fijos
 * en la demo; su catálogo sale del store (por si el panel vendor lo edita).
 */
export default function VendedorPage(props: PageProps<'/vendedor/[id]'>) {
  const { id } = use(props.params);
  const hidratado = useHydrated();
  const vendedor = vendedorPorId(id);
  const productos = useProductosDeVendedor(id);
  const valoraciones = useValoracionesDeVendedor(id);
  const nota = useNotaVendedor(vendedor);

  if (!vendedor) {
    return (
      <EmptyState
        icono="⚓"
        titulo="Proveedor no encontrado"
        descripcion="Puede que el enlace esté caducado."
        accion={<ButtonLink href="/buscar?modo=proveedores">Ver proveedores</ButtonLink>}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <h1 className="font-display text-2xl font-semibold text-tinta">{vendedor.nombre}</h1>
          {vendedor.verificado && (
            <Badge tono="marea" className="mt-1 shrink-0">
              <span aria-hidden>✓</span> Verificado
            </Badge>
          )}
        </div>
        <LonjaBadge lonja={vendedor.lonja} zona={vendedor.zona} className="self-start" />
        {nota.media !== null && (
          <p className="flex items-center gap-2 text-sm text-tinta-suave">
            <Stars puntuacion={nota.media} mostrarNumero tamano="sm" />
            <span>({nota.num} valoraciones)</span>
          </p>
        )}
        <p className="text-sm text-tinta-suave">{vendedor.descripcion}</p>
      </header>

      <section className="flex flex-col gap-3" aria-label="Catálogo del proveedor">
        <h2 className="font-display text-lg font-semibold text-tinta">Su género de hoy</h2>
        {!hidratado ? (
          <SkeletonLista filas={4} />
        ) : productos.length === 0 ? (
          <EmptyState
            icono="🌅"
            titulo="Hoy no hay género"
            descripcion="Este proveedor no tiene productos a la venta ahora mismo."
          />
        ) : (
          <div className="flex flex-col gap-3">
            {productos.map((producto) => (
              <ProductCard key={producto.id} producto={producto} />
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3" aria-label="Valoraciones">
        <h2 className="font-display text-lg font-semibold text-tinta">
          Lo que dicen sus compradores
        </h2>
        {!hidratado ? (
          <SkeletonLista filas={2} />
        ) : valoraciones.length === 0 ? (
          <p className="text-sm text-tinta-suave">Aún no tiene valoraciones en la demo.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {valoraciones.slice(0, 4).map((valoracion) => (
              <Card key={valoracion.id} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Stars puntuacion={valoracion.puntuacion} tamano="sm" />
                  <span className="text-xs text-tinta-suave">{fechaCorta(valoracion.fecha)}</span>
                </div>
                <p className="text-sm text-tinta">{valoracion.comentario}</p>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

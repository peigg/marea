'use client';

import { useHydrated } from '@/lib/useHydrated';
import { useProductosDeVendedor, useVendedorActivo } from '@/lib/store';
import { ButtonLink, Card, EmptyState } from '@/components/ui';
import { CatalogTable } from '@/components/vendor/CatalogTable';

function EsqueletoTabla() {
  return (
    <Card aria-hidden className="flex animate-pulse flex-col gap-4">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="size-16 rounded-xl bg-espuma" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/3 rounded bg-espuma" />
            <div className="h-3 w-1/4 rounded bg-hielo" />
          </div>
          <div className="h-8 w-24 rounded-lg bg-hielo" />
          <div className="h-8 w-20 rounded-lg bg-hielo" />
        </div>
      ))}
    </Card>
  );
}

export default function CatalogoPage() {
  const hidratado = useHydrated();
  const vendedor = useVendedorActivo();
  const productos = useProductosDeVendedor(vendedor.id);

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-tinta">Catálogo</h1>
          <p className="mt-1 text-sm text-tinta-suave">
            {hidratado
              ? `${productos.length} productos de ${vendedor.nombre}. Edita precio, stock y disponibilidad directamente en la tabla.`
              : 'Cargando el catálogo…'}
          </p>
        </div>
        <ButtonLink href="/vendor/catalogo/nuevo">＋ Nuevo producto</ButtonLink>
      </header>

      {!hidratado ? (
        <EsqueletoTabla />
      ) : productos.length === 0 ? (
        <EmptyState
          icono="🐟"
          titulo="Todavía no tienes productos"
          descripcion="Da de alta tu primer producto para que aparezca en la superficie comprador."
          accion={<ButtonLink href="/vendor/catalogo/nuevo">Dar de alta un producto</ButtonLink>}
        />
      ) : (
        <CatalogTable productos={productos} />
      )}
    </>
  );
}

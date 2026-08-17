'use client';

import Link from 'next/link';
import { useHydrated } from '@/lib/useHydrated';
import { Card } from '@/components/ui';
import { ProductForm } from '@/components/vendor/ProductForm';

export default function NuevoProductoPage() {
  const hidratado = useHydrated();

  return (
    <>
      <header>
        <Link
          href="/vendor/catalogo"
          className="text-sm font-semibold text-tinta-suave transition-colors hover:text-marea"
        >
          ← Volver al catálogo
        </Link>
        <h1 className="mt-2 font-display text-3xl font-semibold text-tinta">Nuevo producto</h1>
        <p className="mt-1 text-sm text-tinta-suave">
          El producto quedará visible al instante en la búsqueda de la superficie comprador.
        </p>
      </header>

      {hidratado ? (
        <ProductForm />
      ) : (
        <Card aria-hidden className="max-w-3xl animate-pulse">
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="space-y-2">
                <div className="h-3 w-1/3 rounded bg-espuma" />
                <div className="h-9 rounded-xl bg-hielo" />
              </div>
            ))}
          </div>
        </Card>
      )}
    </>
  );
}

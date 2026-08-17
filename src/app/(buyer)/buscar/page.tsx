'use client';

import { use, useMemo, useState } from 'react';
import { FilterChips, ProductCard, SkeletonLista, VendorCard } from '@/components/buyer';
import { EmptyState } from '@/components/ui';
import { VENDEDORES } from '@/data';
import { cn } from '@/lib/cn';
import { useMareaStore } from '@/lib/store';
import { useHydrated } from '@/lib/useHydrated';

/**
 * Buscador con dos modos (C3, C4): productos (texto + fresco/congelado + lonja)
 * y proveedores (texto sobre los 6 vendedores). Todo filtra en memoria, sin
 * recargar. Los productos salen del catálogo vivo del store.
 */

type Modo = 'productos' | 'proveedores';

/** Búsqueda laxa: sin mayúsculas ni tildes ("bogavante" encuentra "Bogavante"). */
function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

const OPCIONES_PRESENTACION = [
  { valor: 'todas', etiqueta: 'Todo' },
  { valor: 'fresco', etiqueta: 'Fresco' },
  { valor: 'congelado', etiqueta: 'Congelado' },
];

export default function BuscarPage(props: PageProps<'/buscar'>) {
  const searchParams = use(props.searchParams);
  const modoInicial: Modo = searchParams.modo === 'proveedores' ? 'proveedores' : 'productos';

  const hidratado = useHydrated();
  const productos = useMareaStore((s) => s.productos);

  const [modo, setModo] = useState<Modo>(modoInicial);
  const [texto, setTexto] = useState('');
  const [presentacion, setPresentacion] = useState('todas');
  const [lonja, setLonja] = useState('todas');

  const lonjas = useMemo(
    () => [...new Set(productos.map((p) => p.lonjaOrigen))].sort((a, b) => a.localeCompare(b, 'es')),
    [productos],
  );

  const consulta = normalizar(texto.trim());

  const productosFiltrados = useMemo(
    () =>
      productos.filter((p) => {
        if (presentacion !== 'todas' && p.presentacion !== presentacion) return false;
        if (lonja !== 'todas' && p.lonjaOrigen !== lonja) return false;
        if (!consulta) return true;
        const pajar = normalizar(
          `${p.nombreComercial} ${p.especie} ${p.nombreCientifico} ${p.lonjaOrigen}`,
        );
        return pajar.includes(consulta);
      }),
    [productos, presentacion, lonja, consulta],
  );

  const vendedoresFiltrados = useMemo(
    () =>
      VENDEDORES.filter((v) => {
        if (!consulta) return true;
        return normalizar(`${v.nombre} ${v.lonja} ${v.zona}`).includes(consulta);
      }),
    [consulta],
  );

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-2xl font-semibold text-tinta">Buscar</h1>

      <div role="tablist" aria-label="Modo de búsqueda" className="grid grid-cols-2 gap-1 rounded-full bg-espuma p-1">
        {(
          [
            { valor: 'productos', etiqueta: 'Productos' },
            { valor: 'proveedores', etiqueta: 'Proveedores' },
          ] as const
        ).map((opcion) => (
          <button
            key={opcion.valor}
            type="button"
            role="tab"
            aria-selected={modo === opcion.valor}
            onClick={() => setModo(opcion.valor)}
            className={cn(
              'cursor-pointer rounded-full px-3 py-2 text-sm font-semibold transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marea',
              modo === opcion.valor ? 'bg-marea text-white shadow-sm' : 'text-marea hover:bg-white/60',
            )}
          >
            {opcion.etiqueta}
          </button>
        ))}
      </div>

      <input
        type="search"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder={
          modo === 'productos' ? 'Especie, nombre o lonja…' : 'Nombre, lonja o zona…'
        }
        aria-label={modo === 'productos' ? 'Buscar productos' : 'Buscar proveedores'}
        className="rounded-2xl border border-borde bg-white px-4 py-3 text-sm text-tinta placeholder:text-tinta-suave/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-marea"
      />

      {modo === 'productos' ? (
        <>
          <FilterChips
            etiqueta="Presentación"
            opciones={OPCIONES_PRESENTACION}
            valor={presentacion}
            onCambio={setPresentacion}
          />
          <FilterChips
            etiqueta="Lonja de origen"
            opciones={[
              { valor: 'todas', etiqueta: 'Todas las lonjas' },
              ...lonjas.map((l) => ({ valor: l, etiqueta: l })),
            ]}
            valor={lonja}
            onCambio={setLonja}
          />

          {!hidratado ? (
            <SkeletonLista filas={5} />
          ) : productosFiltrados.length === 0 ? (
            <EmptyState
              icono="🎣"
              titulo="Nada en las redes"
              descripcion="Prueba con otra especie o quita algún filtro."
            />
          ) : (
            <div className="flex flex-col gap-3" aria-live="polite">
              <p className="text-xs text-tinta-suave">
                {productosFiltrados.length}{' '}
                {productosFiltrados.length === 1 ? 'resultado' : 'resultados'}
              </p>
              {productosFiltrados.map((producto) => (
                <ProductCard key={producto.id} producto={producto} />
              ))}
            </div>
          )}
        </>
      ) : vendedoresFiltrados.length === 0 ? (
        <EmptyState
          icono="⚓"
          titulo="Ningún proveedor coincide"
          descripcion="Prueba con el nombre de una lonja o una zona."
        />
      ) : (
        <div className="flex flex-col gap-3" aria-live="polite">
          {vendedoresFiltrados.map((vendedor) => (
            <VendorCard key={vendedor.id} vendedor={vendedor} />
          ))}
        </div>
      )}
    </div>
  );
}

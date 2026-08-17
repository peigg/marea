'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { etiquetaCategoria, etiquetaPresentacion } from '@/lib/format';
import { redondear2 } from '@/lib/pricing';
import { useMareaStore, useVendedorActivo } from '@/lib/store';
import type {
  CategoriaProducto,
  NuevoProducto,
  Presentacion,
  UnidadVenta,
} from '@/lib/types';
import { Button, ButtonLink, Card } from '@/components/ui';

const CATEGORIAS: CategoriaProducto[] = [
  'pescado_blanco',
  'pescado_azul',
  'marisco',
  'cefalopodo',
  'bivalvo',
];

const PRESENTACIONES: Presentacion[] = ['fresco', 'congelado'];

/** Copy del formulario, no dato de negocio: la unidad real viaja en `unidadVenta`. */
const ETIQUETA_UNIDAD: Record<UnidadVenta, string> = {
  kg: 'Por kilo (€/kg)',
  pieza: 'Por pieza (€/ud)',
  bandeja: 'Por bandeja (€/bandeja)',
};

const CLASE_CAMPO =
  'w-full rounded-xl border border-borde bg-white px-3 py-2 text-sm text-tinta ' +
  'focus:outline-2 focus:outline-marea';

function Campo({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-semibold text-tinta">
      {etiqueta}
      {children}
    </label>
  );
}

/**
 * Alta de producto del panel vendedor. El store asigna `id` y `vendedorId`; la
 * lonja se precarga con la del vendedor logueado pero es editable (un vendedor
 * puede comprar en más de una rula).
 */
export function ProductForm() {
  const router = useRouter();
  const vendedor = useVendedorActivo();
  const addProduct = useMareaStore((s) => s.addProduct);

  const [especie, setEspecie] = useState('');
  const [nombreComercial, setNombreComercial] = useState('');
  const [nombreCientifico, setNombreCientifico] = useState('');
  const [presentacion, setPresentacion] = useState<Presentacion>('fresco');
  const [categoria, setCategoria] = useState<CategoriaProducto>('pescado_blanco');
  const [formato, setFormato] = useState('');
  const [unidadVenta, setUnidadVenta] = useState<UnidadVenta>('kg');
  const [pesoAproxKg, setPesoAproxKg] = useState('1');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('10');
  const [disponibleHoy, setDisponibleHoy] = useState(true);
  const [lonjaOrigen, setLonjaOrigen] = useState(vendedor.lonja);
  const [error, setError] = useState<string | null>(null);

  const enviar = () => {
    const precioNum = Number(precio);
    const stockNum = Number(stock);
    const pesoNum = Number(pesoAproxKg);

    if (!especie.trim() || !nombreComercial.trim() || !nombreCientifico.trim()) {
      setError('Rellena la especie y los nombres comercial y científico.');
      return;
    }
    if (!formato.trim()) {
      setError('Describe el formato de venta (p. ej. "Pieza entera 1,5–2 kg").');
      return;
    }
    if (!lonjaOrigen.trim()) {
      setError('La lonja de origen es obligatoria: es la propuesta de valor de MAREA.');
      return;
    }
    if (!Number.isFinite(precioNum) || precioNum <= 0) {
      setError('Indica un precio mayor que cero.');
      return;
    }
    if (!Number.isFinite(stockNum) || stockNum < 0) {
      setError('El stock no puede ser negativo.');
      return;
    }
    if (!Number.isFinite(pesoNum) || pesoNum <= 0) {
      setError('Indica el peso aproximado por unidad de venta.');
      return;
    }

    const nuevo: NuevoProducto = {
      especie: especie.trim(),
      nombreComercial: nombreComercial.trim(),
      nombreCientifico: nombreCientifico.trim(),
      presentacion,
      categoria,
      formato: formato.trim(),
      unidadVenta,
      pesoAproxKg: pesoNum,
      precio: redondear2(precioNum),
      stock: Math.round(stockNum),
      disponibleHoy,
      lonjaOrigen: lonjaOrigen.trim(),
    };

    addProduct(nuevo, vendedor.id);
    router.push('/vendor/catalogo');
  };

  return (
    <Card className="max-w-3xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          enviar();
        }}
        noValidate
        className="flex flex-col gap-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Especie">
            <input
              className={CLASE_CAMPO}
              value={especie}
              onChange={(e) => setEspecie(e.target.value)}
              placeholder="Merluza"
              required
            />
          </Campo>
          <Campo etiqueta="Nombre comercial">
            <input
              className={CLASE_CAMPO}
              value={nombreComercial}
              onChange={(e) => setNombreComercial(e.target.value)}
              placeholder="Merluza del pincho"
              required
            />
          </Campo>
          <Campo etiqueta="Nombre científico">
            <input
              className={CLASE_CAMPO}
              value={nombreCientifico}
              onChange={(e) => setNombreCientifico(e.target.value)}
              placeholder="Merluccius merluccius"
              required
            />
          </Campo>
          <Campo etiqueta="Categoría">
            <select
              className={CLASE_CAMPO}
              value={categoria}
              onChange={(e) => setCategoria(e.target.value as CategoriaProducto)}
            >
              {CATEGORIAS.map((c) => (
                <option key={c} value={c}>
                  {etiquetaCategoria(c)}
                </option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Presentación">
            <select
              className={CLASE_CAMPO}
              value={presentacion}
              onChange={(e) => setPresentacion(e.target.value as Presentacion)}
            >
              {PRESENTACIONES.map((p) => (
                <option key={p} value={p}>
                  {etiquetaPresentacion(p)}
                </option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Formato de venta">
            <input
              className={CLASE_CAMPO}
              value={formato}
              onChange={(e) => setFormato(e.target.value)}
              placeholder="Pieza entera 1,5–2 kg"
              required
            />
          </Campo>
          <Campo etiqueta="Unidad de venta">
            <select
              className={CLASE_CAMPO}
              value={unidadVenta}
              onChange={(e) => setUnidadVenta(e.target.value as UnidadVenta)}
            >
              {(Object.keys(ETIQUETA_UNIDAD) as UnidadVenta[]).map((u) => (
                <option key={u} value={u}>
                  {ETIQUETA_UNIDAD[u]}
                </option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Peso aprox. por unidad (kg)">
            <input
              type="number"
              inputMode="decimal"
              min={0.1}
              step={0.1}
              className={CLASE_CAMPO}
              value={pesoAproxKg}
              onChange={(e) => setPesoAproxKg(e.target.value)}
              required
            />
          </Campo>
          <Campo etiqueta="Precio (€)">
            <input
              type="number"
              inputMode="decimal"
              min={0.05}
              step={0.05}
              className={CLASE_CAMPO}
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              placeholder="16,90"
              required
            />
          </Campo>
          <Campo etiqueta="Stock disponible hoy">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              className={CLASE_CAMPO}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
            />
          </Campo>
          <div className="sm:col-span-2">
            <Campo etiqueta="Lonja de origen">
              <input
                className={CLASE_CAMPO}
                value={lonjaOrigen}
                onChange={(e) => setLonjaOrigen(e.target.value)}
                required
              />
            </Campo>
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm font-semibold text-tinta">
          <input
            type="checkbox"
            checked={disponibleHoy}
            onChange={(e) => setDisponibleHoy(e.target.checked)}
            className="size-4 accent-marea"
          />
          Disponible hoy en la superficie comprador
        </label>

        {error && (
          <p role="alert" className="text-sm font-semibold text-peligro">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-borde pt-4 sm:flex-row sm:justify-end">
          <ButtonLink href="/vendor/catalogo" variante="fantasma">
            Cancelar
          </ButtonLink>
          <Button type="submit">Añadir al catálogo</Button>
        </div>
      </form>
    </Card>
  );
}

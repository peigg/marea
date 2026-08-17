import type {
  CategoriaProducto,
  EstadoPedido,
  Presentacion,
  UnidadVenta,
} from './types';

/**
 * Formateo para es-ES. Las fechas fijan `timeZone: 'Europe/Madrid'` a propósito:
 * sin ella el render de servidor (UTC) y el del navegador podrían dar días
 * distintos y romper la hidratación.
 */

const EUR = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
});

const NUMERO = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const FECHA_CORTA = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Europe/Madrid',
});

const FECHA_HORA = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Madrid',
});

/** "16,90 €" */
export function eur(importe: number): string {
  return EUR.format(importe);
}

/** "1,5" — número suelto, sin unidad. */
export function numero(valor: number): string {
  return NUMERO.format(valor);
}

/** "12 %" */
export function porcentaje(valor: number): string {
  return `${NUMERO.format(valor)} %`;
}

/** "1,5 kg" */
export function kg(valor: number): string {
  return `${NUMERO.format(valor)} kg`;
}

/** "6 ago 2026" */
export function fechaCorta(iso: string): string {
  return FECHA_CORTA.format(new Date(iso));
}

/** "6 ago, 10:15" */
export function fechaHora(iso: string): string {
  return FECHA_HORA.format(new Date(iso));
}

const UNIDADES: Record<UnidadVenta, { singular: string; plural: string; abrev: string }> = {
  kg: { singular: 'kilo', plural: 'kilos', abrev: 'kg' },
  pieza: { singular: 'pieza', plural: 'piezas', abrev: 'ud' },
  bandeja: { singular: 'bandeja', plural: 'bandejas', abrev: 'bandeja' },
};

/** "kg" / "ud" / "bandeja" — para precios tipo "16,90 €/kg". */
export function abrevUnidad(unidad: UnidadVenta): string {
  return UNIDADES[unidad].abrev;
}

/** "2 piezas", "1 kilo" */
export function cantidadConUnidad(cantidad: number, unidad: UnidadVenta): string {
  const { singular, plural } = UNIDADES[unidad];
  return `${NUMERO.format(cantidad)} ${cantidad === 1 ? singular : plural}`;
}

/** "16,90 €/kg" */
export function precioPorUnidad(precio: number, unidad: UnidadVenta): string {
  return `${eur(precio)}/${abrevUnidad(unidad)}`;
}

const ESTADOS: Record<EstadoPedido, string> = {
  confirmado: 'Confirmado',
  preparando: 'Preparando',
  en_camino: 'En camino',
  entregado: 'Entregado',
};

export function etiquetaEstado(estado: EstadoPedido): string {
  return ESTADOS[estado];
}

const CATEGORIAS: Record<CategoriaProducto, string> = {
  pescado_blanco: 'Pescado blanco',
  pescado_azul: 'Pescado azul',
  marisco: 'Marisco',
  cefalopodo: 'Cefalópodo',
  bivalvo: 'Bivalvo',
};

export function etiquetaCategoria(categoria: CategoriaProducto): string {
  return CATEGORIAS[categoria];
}

const PRESENTACIONES: Record<Presentacion, string> = {
  fresco: 'Fresco',
  congelado: 'Congelado',
};

export function etiquetaPresentacion(presentacion: Presentacion): string {
  return PRESENTACIONES[presentacion];
}

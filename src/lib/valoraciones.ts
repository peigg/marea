import { VALORACIONES } from '@/data';
import type { Valoracion, Vendedor } from './types';

/**
 * Nota del vendedor: única fuente para TODAS las superficies que la pintan
 * (ficha pública, tarjeta del buscador y KPI del panel de ventas). Sin esto cada
 * pantalla contaba una cosa distinta: la ficha enseñaba el dato maestro y el
 * panel la media de las valoraciones cargadas en el store.
 *
 * Criterio anti doble conteo: `valoracionMedia`/`numValoraciones` del dato
 * maestro YA incluyen el histórico completo del vendedor, y las valoraciones
 * seed de `src/data/reviews.ts` forman parte de ese histórico (solo son la
 * muestra que se enseña en pantalla). Por eso al combinar se descartan por id:
 * solo suman las valoraciones creadas durante la demo.
 */

const IDS_SEED = new Set(VALORACIONES.map((v) => v.id));

export interface NotaVendedor {
  /** Media sobre 5, ya combinada. `null` si el vendedor no tiene ninguna. */
  media: number | null;
  /** Total de valoraciones detrás de la media (histórico + las de la demo). */
  num: number;
}

/**
 * Combina el histórico del dato maestro con las valoraciones creadas durante la
 * demo: (media × num + suma de las nuevas) / (num + nuevas). Se redondea a 2
 * decimales, no a 1: incluso con el histórico a escala de demo (ver
 * `src/data/vendors.ts`), una valoración nueva mueve la nota en centésimas, y a
 * 1 decimal el efecto de valorar sería invisible en pantalla.
 */
export function notaVendedor(vendedor: Vendedor, valoraciones: Valoracion[]): NotaVendedor {
  const nuevas = valoraciones.filter(
    (v) => v.vendedorId === vendedor.id && !IDS_SEED.has(v.id),
  );

  const num = vendedor.numValoraciones + nuevas.length;
  if (num === 0) return { media: null, num: 0 };

  const suma =
    vendedor.valoracionMedia * vendedor.numValoraciones +
    nuevas.reduce((acc, v) => acc + v.puntuacion, 0);

  return { media: Math.round((suma / num) * 100) / 100, num };
}

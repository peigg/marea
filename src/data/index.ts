/** Punto de entrada único de los datos mock de la demo. */

export * from './config';
export { VENDEDORES } from './vendors';
export { PRODUCTOS } from './products';
export { PEDIDOS, PAGOS } from './orders';
export { USUARIO, USUARIOS } from './users';
export { VALORACIONES } from './reviews';

import { VENDEDOR_DEMO_ID } from './config';
import { USUARIO } from './users';
import { VENDEDORES } from './vendors';
import type { Direccion, Vendedor } from '@/lib/types';

/** Vendedor del login simulado del panel (Pesqueira de Ribeira). */
export const VENDEDOR_DEMO: Vendedor = (() => {
  const vendedor = VENDEDORES.find((v) => v.id === VENDEDOR_DEMO_ID);
  if (!vendedor) throw new Error(`VENDEDOR_DEMO_ID no existe: ${VENDEDOR_DEMO_ID}`);
  return vendedor;
})();

/** Los vendedores no cambian durante la demo: se pueden resolver desde los datos. */
export function vendedorPorId(id: string): Vendedor | undefined {
  return VENDEDORES.find((v) => v.id === id);
}

export function direccionPorId(id: string): Direccion | undefined {
  return USUARIO.direcciones.find((d) => d.id === id);
}

/** Dirección marcada como predeterminada (o la primera). */
export function direccionPredeterminada(): Direccion {
  return USUARIO.direcciones.find((d) => d.predeterminada) ?? USUARIO.direcciones[0];
}

import type { EstadoPedido } from './types';

/** Orden canónico del ciclo de vida de un pedido (regla 4). */
export const SECUENCIA_ESTADOS: readonly EstadoPedido[] = [
  'confirmado',
  'preparando',
  'en_camino',
  'entregado',
] as const;

/** Posición del estado dentro de la secuencia (0–3). */
export function indiceEstado(estado: EstadoPedido): number {
  return SECUENCIA_ESTADOS.indexOf(estado);
}

/** Estado siguiente, o `null` si ya está entregado. */
export function siguienteEstado(estado: EstadoPedido): EstadoPedido | null {
  return SECUENCIA_ESTADOS[indiceEstado(estado) + 1] ?? null;
}

/**
 * Texto del botón de avance del panel vendedor: cada estado ofrece SOLO su
 * acción, y "entregado" no ofrece ninguna.
 */
export const ACCION_AVANCE: Record<EstadoPedido, string | null> = {
  confirmado: 'Marcar como preparando',
  preparando: 'Marcar en camino',
  en_camino: 'Marcar como entregado',
  entregado: null,
};

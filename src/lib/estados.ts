import type { EstadoPedido, Pago } from './types';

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
 * Estado del pago simulado que corresponde a cada estado del pedido. Única
 * fuente: la usan los datos seed y `advanceOrder`, de forma que un pedido seed y
 * uno creado en la demo en el mismo estado enseñan siempre la misma etiqueta.
 */
const ESTADO_PAGO: Record<EstadoPedido, Pago['estado']> = {
  confirmado: 'pagado',
  preparando: 'pendiente_liquidacion',
  en_camino: 'pendiente_liquidacion',
  entregado: 'liquidado',
};

export function estadoPagoPara(estado: EstadoPedido): Pago['estado'] {
  return ESTADO_PAGO[estado];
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

import {
  COMISION_B2C_PCT,
  ENVIO_GRATIS_DESDE,
  GASTOS_ENVIO,
} from '@/data/config';

/**
 * Aritmética de dinero de la demo. Toda superficie (carrito, checkout, panel de
 * ventas, datos seed) pasa por aquí para que los números cuadren siempre entre sí.
 */

/** Redondeo a 2 decimales evitando el ruido binario de los flotantes. */
export function redondear2(importe: number): number {
  return Math.round((importe + Number.EPSILON) * 100) / 100;
}

/** Gastos de envío según el subtotal (gratis a partir de `ENVIO_GRATIS_DESDE`). */
export function calcularGastosEnvio(subtotal: number): number {
  return subtotal >= ENVIO_GRATIS_DESDE ? 0 : GASTOS_ENVIO;
}

/** Cuánto falta para el envío gratis (0 si ya lo tiene). */
export function faltaParaEnvioGratis(subtotal: number): number {
  return redondear2(Math.max(0, ENVIO_GRATIS_DESDE - subtotal));
}

/**
 * Comisión del marketplace sobre el TOTAL del pedido (envío incluido).
 * Criterio de la demo, elegido porque hace la liquidación verificable a simple
 * vista: comisión = total × pct, liquidación = total − comisión.
 */
export function calcularComision(
  total: number,
  comisionPct: number = COMISION_B2C_PCT,
): number {
  return redondear2((total * comisionPct) / 100);
}

/** Importe neto que cobra el vendedor: total − comisión. */
export function calcularLiquidacion(total: number, comisionImporte: number): number {
  return redondear2(total - comisionImporte);
}

/** Subtotal de una línea: precio por unidad de venta × cantidad. */
export function calcularSubtotalLinea(precio: number, cantidad: number): number {
  return redondear2(precio * cantidad);
}

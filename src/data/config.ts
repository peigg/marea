/**
 * Parámetros de negocio de la demo (regla 2 — "el backend manda").
 * NINGÚN componente debe hardcodear comisión, gastos de envío ni franjas:
 * todo se importa desde aquí.
 */

/** Comisión por defecto del marketplace sobre ventas B2C, en %. */
export const COMISION_B2C_PCT = 12;

/** Gastos de envío por pedido, en €. */
export const GASTOS_ENVIO = 4.95;

/** A partir de este subtotal (€) el envío es gratuito. */
export const ENVIO_GRATIS_DESDE = 60;

/** Franjas de entrega ofrecidas en el checkout. */
export const FRANJAS_HORARIAS = [
  'Mañana 10:00–14:00',
  'Tarde 17:00–21:00',
] as const;

/** Cuota mensual (€) de cada plan de suscripción del vendedor. */
export const CUOTA_SUSCRIPCION = { basico: 29, pro: 79 } as const;

/** Clave de localStorage del estado persistido de la demo. */
export const STORAGE_KEY = 'marea-demo-v1';

/** Usuario del login simulado en la superficie comprador. */
export const USUARIO_DEMO_ID = 'usr-marta';

/** Vendedor del login simulado en el panel vendedor (Pesqueira de Ribeira). */
export const VENDEDOR_DEMO_ID = 'ven-ribeira';

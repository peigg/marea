/**
 * Modelo de datos de la demo MAREA.
 * Los tipos del dominio son los aprobados en `Docs/Plan_Demo_v1.md` (bloque 2.3),
 * copiados tal cual. Al final del archivo se añaden los tipos auxiliares que
 * necesita el estado de cliente (carrito, sesión, formularios).
 */

export type EstadoPedido = 'confirmado' | 'preparando' | 'en_camino' | 'entregado';
export type Presentacion = 'fresco' | 'congelado';
export type CategoriaProducto = 'pescado_blanco' | 'pescado_azul' | 'marisco' | 'cefalopodo' | 'bivalvo';
export type UnidadVenta = 'kg' | 'pieza' | 'bandeja';

export interface Direccion { id: string; etiqueta: string; calle: string; ciudad: string; provincia: string; cp: string; predeterminada: boolean; }

export interface Usuario {
  id: string; nombre: string; email: string; telefono: string;
  tipo: 'particular' | 'profesional';           // B2B futuro, ya en el modelo
  direcciones: Direccion[];
  metodoPago: { tipo: 'tarjeta' | 'bizum'; etiqueta: string }; // "Visa ···· 4242"
}

export interface Vendedor {
  id: string; nombre: string; cif: string;
  lonja: string; zona: string;                   // "Lonja de Ribeira", "Ría de Arousa (A Coruña)"
  descripcion: string;
  verificado: boolean; ibanEnmascarado: string;
  valoracionMedia: number; numValoraciones: number;
  comisionPct: number;                           // regla 2: la comisión vive en los datos
  suscripcion: 'basico' | 'pro';
}

export interface Producto {
  id: string; vendedorId: string;
  especie: string; nombreComercial: string; nombreCientifico: string;
  presentacion: Presentacion; categoria: CategoriaProducto;
  formato: string;                               // "Pieza entera 1,5–2 kg", "Bandeja 500 g"
  unidadVenta: UnidadVenta; pesoAproxKg: number; // peso por unidad de venta
  precio: number;                                // € por unidadVenta — solo de src/data (regla 2)
  stock: number;                                 // unidades disponibles hoy
  disponibleHoy: boolean;
  lonjaOrigen: string;                           // regla 3: obligatorio, nunca opcional
  destacado?: boolean; etiquetaOferta?: string;
}

export interface LineaPedido {
  productoId: string; nombreComercial: string;   // snapshot para histórico
  cantidad: number; unidad: UnidadVenta; precioUnitario: number; subtotal: number;
}

export interface Pedido {
  id: string;                                    // "PED-2026-0001"
  usuarioId: string; vendedorId: string;         // UNO solo (regla 1)
  estado: EstadoPedido;
  historialEstados: { estado: EstadoPedido; fecha: string }[];
  lineas: LineaPedido[];
  direccionEntrega: Direccion; franjaHoraria: string; // "Mañana 10:00–14:00"
  subtotal: number; gastosEnvio: number; total: number;
  comisionPct: number; comisionImporte: number;
  creadoEl: string;                              // ISO
}

export interface Pago {
  id: string; pedidoId: string; importe: number;
  estado: 'pagado' | 'pendiente_liquidacion' | 'liquidado';
  transaccionId: string; liquidacionVendedor: number; // importe − comisión
}

export interface Valoracion {
  id: string; pedidoId: string; usuarioId: string; vendedorId: string;
  productoId?: string; puntuacion: 1 | 2 | 3 | 4 | 5; comentario: string; fecha: string;
}

// ── Tipos auxiliares del estado de cliente (no forman parte del modelo de datos) ──

/** Rol activo del login simulado. `null` = nadie ha entrado todavía. */
export type Rol = 'comprador' | 'vendedor';

/**
 * Línea del carrito. Guarda solo la referencia y la cantidad: precio, stock y
 * disponibilidad se leen siempre del catálogo (regla 2 — "el backend manda").
 */
export interface LineaCarrito { productoId: string; cantidad: number; }

/** Resultado de `addToCart`: la regla "un pedido, un vendedor" vive en el store. */
export type ResultadoAddToCart =
  | { ok: true }
  | {
      ok: false;
      motivo: 'vendedor_distinto';
      vendedorActualId: string;
      vendedorNuevoId: string;
    }
  | { ok: false; motivo: 'sin_stock' | 'no_disponible' | 'producto_desconocido' };

/**
 * Resultado de `checkout`. La disponibilidad y el stock se revalidan contra el
 * catálogo al cerrar el pedido (pueden haber cambiado desde que se llenó el
 * carrito), y el motivo llega a la UI para poder señalar el producto culpable.
 */
export type ResultadoCheckout =
  | { ok: true; pedido: Pedido }
  | { ok: false; motivo: 'carrito_vacio' | 'direccion_desconocida' }
  | {
      ok: false;
      motivo: 'sin_stock' | 'no_disponible' | 'producto_desconocido';
      productoId: string;
    };

/** Alta de producto desde el panel vendedor: el store pone `id` y `vendedorId`. */
export type NuevoProducto = Omit<Producto, 'id' | 'vendedorId'>;

/** Nueva valoración: el store pone `id`, `usuarioId`, `vendedorId` y `fecha`. */
export interface NuevaValoracion {
  pedidoId: string;
  puntuacion: 1 | 2 | 3 | 4 | 5;
  comentario: string;
  productoId?: string;
}

/** Resumen económico del carrito, calculado siempre desde catálogo + config. */
export interface ResumenCarrito {
  lineas: {
    producto: Producto;
    cantidad: number;
    subtotal: number;
  }[];
  vendedor: Vendedor | null;
  numArticulos: number;
  subtotal: number;
  gastosEnvio: number;
  total: number;
  faltaParaEnvioGratis: number;
}

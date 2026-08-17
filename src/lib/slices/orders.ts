import { PAGOS, PEDIDOS, VALORACIONES, direccionPorId, vendedorPorId } from '@/data';
import { COMISION_B2C_PCT } from '@/data/config';
import { estadoPagoPara, siguienteEstado } from '../estados';
import {
  calcularComision,
  calcularGastosEnvio,
  calcularLiquidacion,
  calcularSubtotalLinea,
  redondear2,
} from '../pricing';
import type {
  LineaPedido,
  NuevaValoracion,
  Pago,
  Pedido,
  ResultadoCheckout,
  Valoracion,
} from '../types';
import type { MareaSlice } from './base';

export interface OrdersState {
  pedidos: Pedido[];
  pagos: Pago[];
  valoraciones: Valoracion[];
}

export interface OrdersActions {
  /**
   * Cierra el carrito como pedido 'confirmado': crea el pago simulado,
   * descuenta stock del catálogo y vacía el carrito. Antes revalida contra el
   * catálogo que cada línea siga disponible y con stock suficiente; si alguna
   * no lo está, aborta sin tocar nada y devuelve el motivo.
   */
  checkout: (direccionId: string, franjaHoraria: string) => ResultadoCheckout;
  /** Avanza al siguiente estado y anota el salto en `historialEstados`. */
  advanceOrder: (pedidoId: string) => void;
  /** Solo se puede valorar un pedido entregado. */
  addReview: (input: NuevaValoracion) => Valoracion | null;
}

export type OrdersSlice = OrdersState & OrdersActions;

export function estadoInicialOrders(): OrdersState {
  return {
    pedidos: PEDIDOS.map((p) => ({ ...p })),
    pagos: PAGOS.map((p) => ({ ...p })),
    valoraciones: VALORACIONES.map((v) => ({ ...v })),
  };
}

/** Siguiente identificador correlativo del año en curso: "PED-2026-0006". */
function nuevoIdPedido(pedidos: Pedido[]): string {
  const anio = new Date().getFullYear();
  const prefijo = `PED-${anio}-`;
  const ultimo = pedidos
    .filter((p) => p.id.startsWith(prefijo))
    .reduce((max, p) => Math.max(max, Number(p.id.slice(prefijo.length)) || 0), 0);
  return `${prefijo}${String(ultimo + 1).padStart(4, '0')}`;
}

export const createOrdersSlice: MareaSlice<OrdersSlice> = (set, get) => ({
  ...estadoInicialOrders(),

  checkout: (direccionId, franjaHoraria) => {
    const { lineas, vendedorId, productos, usuarioId, pedidos } = get();
    if (!lineas.length || !vendedorId) return { ok: false, motivo: 'carrito_vacio' };

    const direccionEntrega = direccionPorId(direccionId);
    if (!direccionEntrega) return { ok: false, motivo: 'direccion_desconocida' };

    const lineasPedido: LineaPedido[] = [];
    for (const linea of lineas) {
      const producto = productos.find((p) => p.id === linea.productoId);
      if (!producto) {
        return { ok: false, motivo: 'producto_desconocido', productoId: linea.productoId };
      }
      if (!producto.disponibleHoy) {
        return { ok: false, motivo: 'no_disponible', productoId: producto.id };
      }
      if (producto.stock < linea.cantidad) {
        return { ok: false, motivo: 'sin_stock', productoId: producto.id };
      }
      lineasPedido.push({
        productoId: producto.id,
        nombreComercial: producto.nombreComercial,
        cantidad: linea.cantidad,
        unidad: producto.unidadVenta,
        precioUnitario: producto.precio,
        subtotal: calcularSubtotalLinea(producto.precio, linea.cantidad),
      });
    }

    const subtotal = redondear2(lineasPedido.reduce((acc, l) => acc + l.subtotal, 0));
    const gastosEnvio = calcularGastosEnvio(subtotal);
    const total = redondear2(subtotal + gastosEnvio);
    const comisionPct = vendedorPorId(vendedorId)?.comisionPct ?? COMISION_B2C_PCT;
    const comisionImporte = calcularComision(total, comisionPct);
    const creadoEl = new Date().toISOString();

    const pedido: Pedido = {
      id: nuevoIdPedido(pedidos),
      usuarioId,
      vendedorId,
      estado: 'confirmado',
      historialEstados: [{ estado: 'confirmado', fecha: creadoEl }],
      lineas: lineasPedido,
      direccionEntrega,
      franjaHoraria,
      subtotal,
      gastosEnvio,
      total,
      comisionPct,
      comisionImporte,
      creadoEl,
    };

    const pago: Pago = {
      id: `PAG-${pedido.id.slice(4)}`,
      pedidoId: pedido.id,
      importe: total,
      estado: estadoPagoPara(pedido.estado),
      transaccionId: `tx_demo_${pedido.id.toLowerCase().replaceAll('-', '')}`,
      liquidacionVendedor: calcularLiquidacion(total, comisionImporte),
    };

    const vendidas = new Map(lineasPedido.map((l) => [l.productoId, l.cantidad]));

    set((state) => ({
      pedidos: [pedido, ...state.pedidos],
      pagos: [pago, ...state.pagos],
      // Cada línea se validó contra el stock arriba: la resta nunca baja de 0.
      productos: state.productos.map((p) =>
        vendidas.has(p.id) ? { ...p, stock: p.stock - (vendidas.get(p.id) ?? 0) } : p,
      ),
      lineas: [],
      vendedorId: null,
    }));

    return { ok: true, pedido };
  },

  advanceOrder: (pedidoId) => {
    set((state) => {
      const actual = state.pedidos.find((p) => p.id === pedidoId);
      const siguiente = actual ? siguienteEstado(actual.estado) : null;
      if (!siguiente) return {};

      return {
        pedidos: state.pedidos.map((pedido) =>
          pedido.id === pedidoId
            ? {
                ...pedido,
                estado: siguiente,
                historialEstados: [
                  ...pedido.historialEstados,
                  { estado: siguiente, fecha: new Date().toISOString() },
                ],
              }
            : pedido,
        ),
        // El pago acompaña al pedido en TODOS los saltos, con la misma tabla que
        // usan los datos seed: nunca se queda desfasado a mitad del ciclo.
        pagos: state.pagos.map((pago) =>
          pago.pedidoId === pedidoId ? { ...pago, estado: estadoPagoPara(siguiente) } : pago,
        ),
      };
    });
  },

  addReview: ({ pedidoId, puntuacion, comentario, productoId }) => {
    const { pedidos, usuarioId, valoraciones } = get();
    const pedido = pedidos.find((p) => p.id === pedidoId);
    if (!pedido || pedido.estado !== 'entregado') return null;

    const valoracion: Valoracion = {
      id: `val-${pedidoId.toLowerCase()}-${valoraciones.length + 1}`,
      pedidoId,
      usuarioId,
      vendedorId: pedido.vendedorId,
      productoId,
      puntuacion,
      comentario,
      fecha: new Date().toISOString(),
    };

    set((state) => ({ valoraciones: [valoracion, ...state.valoraciones] }));
    return valoracion;
  },
});

import { SECUENCIA_ESTADOS, estadoPagoPara, indiceEstado } from '@/lib/estados';
import {
  calcularComision,
  calcularGastosEnvio,
  calcularLiquidacion,
  calcularSubtotalLinea,
  redondear2,
} from '@/lib/pricing';
import type { EstadoPedido, LineaPedido, Pago, Pedido } from '@/lib/types';
import { FRANJAS_HORARIAS, VENDEDOR_DEMO_ID } from './config';
import { PRODUCTOS } from './products';
import { USUARIO } from './users';
import { VENDEDORES } from './vendors';

function linea(productoId: string, cantidad: number): LineaPedido {
  const producto = PRODUCTOS.find((p) => p.id === productoId);
  if (!producto) throw new Error(`Producto seed desconocido: ${productoId}`);
  return {
    productoId,
    nombreComercial: producto.nombreComercial,
    cantidad,
    unidad: producto.unidadVenta,
    precioUnitario: producto.precio,
    subtotal: calcularSubtotalLinea(producto.precio, cantidad),
  };
}

function direccion(id: string) {
  const dir = USUARIO.direcciones.find((d) => d.id === id);
  if (!dir) throw new Error(`Dirección seed desconocida: ${id}`);
  return dir;
}

/** Historial completo desde 'confirmado' hasta el estado actual, un día por salto. */
function historial(estado: EstadoPedido, creadoEl: string) {
  const inicio = new Date(creadoEl).getTime();
  const UN_DIA = 24 * 60 * 60 * 1000;
  return SECUENCIA_ESTADOS.slice(0, indiceEstado(estado) + 1).map((e, i) => ({
    estado: e,
    fecha: new Date(inicio + i * UN_DIA).toISOString(),
  }));
}

interface SeedPedido {
  id: string;
  vendedorId: string;
  estado: EstadoPedido;
  lineas: [productoId: string, cantidad: number][];
  direccionId: string;
  franjaHoraria: string;
  creadoEl: string;
}

/** Construye el pedido calculando todos los importes: nunca se teclean a mano. */
function construir(seed: SeedPedido): Pedido {
  const vendedor = VENDEDORES.find((v) => v.id === seed.vendedorId);
  if (!vendedor) throw new Error(`Vendedor seed desconocido: ${seed.vendedorId}`);

  const lineas = seed.lineas.map(([productoId, cantidad]) => linea(productoId, cantidad));
  const subtotal = redondear2(lineas.reduce((acc, l) => acc + l.subtotal, 0));
  const gastosEnvio = calcularGastosEnvio(subtotal);
  const total = redondear2(subtotal + gastosEnvio);

  return {
    id: seed.id,
    usuarioId: USUARIO.id,
    vendedorId: seed.vendedorId,
    estado: seed.estado,
    historialEstados: historial(seed.estado, seed.creadoEl),
    lineas,
    direccionEntrega: direccion(seed.direccionId),
    franjaHoraria: seed.franjaHoraria,
    subtotal,
    gastosEnvio,
    total,
    comisionPct: vendedor.comisionPct,
    comisionImporte: calcularComision(total, vendedor.comisionPct),
    creadoEl: seed.creadoEl,
  };
}

const SEEDS: SeedPedido[] = [
  {
    id: 'PED-2026-0001',
    vendedorId: 'ven-celeiro',
    estado: 'entregado',
    lineas: [
      ['prod-merluza-celeiro', 1],
      ['prod-necora', 1],
    ],
    direccionId: 'dir-coruna',
    franjaHoraria: FRANJAS_HORARIAS[0],
    creadoEl: '2026-08-04T09:20:00.000Z',
  },
  {
    id: 'PED-2026-0002',
    vendedorId: 'ven-barbanza',
    estado: 'entregado',
    lineas: [
      ['prod-almeja-fina', 1],
      ['prod-mejillon', 2],
    ],
    direccionId: 'dir-oleiros',
    franjaHoraria: FRANJAS_HORARIAS[1],
    creadoEl: '2026-08-08T16:05:00.000Z',
  },
  {
    id: 'PED-2026-0003',
    vendedorId: 'ven-ribeira',
    estado: 'en_camino',
    lineas: [
      ['prod-merluza-ribeira', 2],
      ['prod-pulpo-ria', 1],
    ],
    direccionId: 'dir-coruna',
    franjaHoraria: FRANJAS_HORARIAS[0],
    creadoEl: '2026-08-15T08:40:00.000Z',
  },
  {
    id: 'PED-2026-0004',
    vendedorId: 'ven-burela',
    estado: 'preparando',
    lineas: [
      ['prod-bonito', 3],
      ['prod-sardina', 2],
      ['prod-bocarte', 2],
    ],
    direccionId: 'dir-coruna',
    franjaHoraria: FRANJAS_HORARIAS[1],
    creadoEl: '2026-08-16T10:12:00.000Z',
  },
  {
    id: 'PED-2026-0005',
    vendedorId: 'ven-aviles',
    estado: 'confirmado',
    lineas: [
      ['prod-pixin', 1],
      ['prod-xarda', 2],
      ['prod-salmonete', 1],
    ],
    direccionId: 'dir-oleiros',
    franjaHoraria: FRANJAS_HORARIAS[0],
    creadoEl: '2026-08-17T07:55:00.000Z',
  },
  // Segundo pedido del vendedor demo, recién entrado: sin él, el panel vendedor
  // arranca sin ningún pedido accionable (el otro ya va "en camino") y el guion
  // de la demo no puede enseñar el ciclo de estados completo.
  {
    id: 'PED-2026-0006',
    vendedorId: VENDEDOR_DEMO_ID,
    estado: 'confirmado',
    lineas: [
      ['prod-rodaballo', 1],
      ['prod-lubina', 1],
    ],
    direccionId: 'dir-oleiros',
    franjaHoraria: FRANJAS_HORARIAS[1],
    creadoEl: '2026-08-17T09:30:00.000Z',
  },
];

/** 6 pedidos seed: los 4 estados representados y 2 entregados con valoración. */
export const PEDIDOS: Pedido[] = SEEDS.map(construir);

export const PAGOS: Pago[] = PEDIDOS.map((pedido, i) => ({
  id: `PAG-2026-${String(i + 1).padStart(4, '0')}`,
  pedidoId: pedido.id,
  importe: pedido.total,
  estado: estadoPagoPara(pedido.estado),
  transaccionId: `tx_demo_${pedido.id.toLowerCase().replaceAll('-', '')}`,
  liquidacionVendedor: calcularLiquidacion(pedido.total, pedido.comisionImporte),
}));

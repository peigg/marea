import type { Valoracion } from '@/lib/types';
import { USUARIO_DEMO_ID } from './config';

/**
 * Valoraciones seed. Las dos primeras corresponden a los pedidos entregados que
 * viven en `orders.ts`; el resto son de pedidos históricos anteriores al periodo
 * cargado en la demo (por eso su id de pedido no aparece en el listado).
 */
export const VALORACIONES: Valoracion[] = [
  {
    id: 'val-0001',
    pedidoId: 'PED-2026-0001',
    usuarioId: USUARIO_DEMO_ID,
    vendedorId: 'ven-celeiro',
    productoId: 'prod-merluza-celeiro',
    puntuacion: 5,
    comentario:
      'La merluza llegó con su marchamo y aún rígida. Se nota la diferencia con la del súper, no hay color.',
    fecha: '2026-08-08T19:30:00.000Z',
  },
  {
    id: 'val-0002',
    pedidoId: 'PED-2026-0002',
    usuarioId: USUARIO_DEMO_ID,
    vendedorId: 'ven-barbanza',
    productoId: 'prod-almeja-fina',
    puntuacion: 5,
    comentario:
      'Abrió absolutamente toda la almeja y sin un grano de arena. El mejillón, enorme.',
    fecha: '2026-08-12T20:10:00.000Z',
  },
  {
    id: 'val-0003',
    pedidoId: 'PED-2025-0912',
    usuarioId: USUARIO_DEMO_ID,
    vendedorId: 'ven-ribeira',
    productoId: 'prod-merluza-ribeira',
    puntuacion: 5,
    comentario:
      'Pedido a las nueve de la mañana y en casa por la tarde. La merluza, impecable y ya limpia.',
    fecha: '2026-07-28T18:45:00.000Z',
  },
  {
    id: 'val-0004',
    pedidoId: 'PED-2025-0874',
    usuarioId: USUARIO_DEMO_ID,
    vendedorId: 'ven-ribeira',
    productoId: 'prod-pulpo-ria',
    puntuacion: 4,
    comentario:
      'Pulpo estupendo, aunque me llegó algo más pequeño de lo que esperaba por el formato.',
    fecha: '2026-07-19T17:20:00.000Z',
  },
  {
    id: 'val-0005',
    pedidoId: 'PED-2025-0790',
    usuarioId: USUARIO_DEMO_ID,
    vendedorId: 'ven-ribeira',
    puntuacion: 3,
    comentario:
      'El producto bien, pero la entrega se salió de la franja de tarde y tuve que esperar en casa.',
    fecha: '2026-07-02T21:05:00.000Z',
  },
  {
    id: 'val-0006',
    pedidoId: 'PED-2025-0655',
    usuarioId: USUARIO_DEMO_ID,
    vendedorId: 'ven-burela',
    productoId: 'prod-bonito',
    puntuacion: 5,
    comentario:
      'Bonito de caña de verdad. Las rodajas venían cortadas al grosor que pedí en el comentario.',
    fecha: '2026-06-24T19:00:00.000Z',
  },
  {
    id: 'val-0007',
    pedidoId: 'PED-2025-0601',
    usuarioId: USUARIO_DEMO_ID,
    vendedorId: 'ven-aviles',
    productoId: 'prod-pixin',
    puntuacion: 4,
    comentario: 'El pixín, de libro. Repetiré, aunque el envío tardó un día más de la cuenta.',
    fecha: '2026-06-11T18:15:00.000Z',
  },
  {
    id: 'val-0008',
    pedidoId: 'PED-2025-0533',
    usuarioId: USUARIO_DEMO_ID,
    vendedorId: 'ven-cudillero',
    productoId: 'prod-percebe',
    puntuacion: 4,
    comentario: 'Percebe de buen calibre y bien vivo. Caro, sí, pero es lo que vale en la lonja.',
    fecha: '2026-05-30T20:40:00.000Z',
  },
];

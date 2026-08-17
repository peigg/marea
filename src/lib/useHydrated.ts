'use client';

import { useSyncExternalStore } from 'react';
import { useMareaStore } from './store';

/**
 * `false` en servidor y en el primer render del cliente; `true` cuando `persist`
 * ha volcado localStorage en el store. Los componentes que pintan datos
 * persistidos (carrito, pedidos, catálogo editado) deben mostrar un skeleton
 * mientras sea `false`: es lo que evita el error de hidratación.
 *
 * Se lee con `useSyncExternalStore` para que React vuelva a consultar el estado
 * justo después de suscribirse, sin perder la rehidratación si terminó antes de
 * montar el componente.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    (alCambiar) => useMareaStore.persist.onFinishHydration(alCambiar),
    () => useMareaStore.persist.hasHydrated(),
    () => false,
  );
}

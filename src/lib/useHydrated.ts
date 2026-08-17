'use client';

import { useEffect, useState } from 'react';
import { useMareaStore } from './store';

/**
 * `false` en servidor y en el primer render del cliente; `true` cuando `persist`
 * ha volcado localStorage en el store. Los componentes que pintan datos
 * persistidos (carrito, pedidos, catálogo editado) deben mostrar un skeleton
 * mientras sea `false`: es lo que evita el error de hidratación.
 */
export function useHydrated(): boolean {
  const [hidratado, setHidratado] = useState(false);

  useEffect(() => {
    const cancelar = useMareaStore.persist.onFinishHydration(() => setHidratado(true));
    // Por si la rehidratación terminó antes de montar este componente.
    if (useMareaStore.persist.hasHydrated()) setHidratado(true);
    return cancelar;
  }, []);

  return hidratado;
}

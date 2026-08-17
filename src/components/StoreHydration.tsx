'use client';

import { useEffect } from 'react';
import { useMareaStore } from '@/lib/store';

/**
 * Dispara la rehidratación del store desde localStorage una vez montado en el
 * cliente (el store usa `skipHydration: true`). No pinta nada; va en el root
 * layout para que las dos superficies compartan el mismo estado persistido.
 */
export function StoreHydration() {
  useEffect(() => {
    void useMareaStore.persist.rehydrate();
  }, []);

  return null;
}

import type { ReactNode } from 'react';
import { TabBar } from '@/components/buyer/TabBar';

/**
 * Shell móvil de la superficie comprador: columna centrada `max-w-md` con la
 * TabBar fija abajo (el `pb-28` del main deja sitio para que nada quede tapado).
 */
export default function BuyerLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
      <main className="flex-1 px-4 pb-28 pt-5">{children}</main>
      <TabBar />
    </div>
  );
}

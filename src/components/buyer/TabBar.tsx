'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';
import { useNumArticulosCarrito } from '@/lib/store';
import { useHydrated } from '@/lib/useHydrated';

/**
 * Barra inferior de la superficie comprador: 5 tabs fijos (C1). El badge del
 * carrito solo se pinta tras hidratar para no romper la hidratación (regla F0).
 */

const TABS = [
  { href: '/inicio', etiqueta: 'Inicio', icono: '🏠' },
  { href: '/buscar', etiqueta: 'Buscar', icono: '🔍' },
  { href: '/carrito', etiqueta: 'Carrito', icono: '🛒' },
  { href: '/pedidos', etiqueta: 'Pedidos', icono: '📦' },
  { href: '/cuenta', etiqueta: 'Cuenta', icono: '👤' },
] as const;

export function TabBar() {
  const pathname = usePathname();
  const hidratado = useHydrated();
  const numArticulos = useNumArticulosCarrito();

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-borde bg-white/95 backdrop-blur"
    >
      <ul className="mx-auto flex w-full max-w-md">
        {TABS.map((tab) => {
          const activo = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={activo ? 'page' : undefined}
                className={cn(
                  'relative flex flex-col items-center gap-0.5 px-1 pb-2.5 pt-2 text-[11px] font-semibold transition-colors',
                  activo ? 'text-marea' : 'text-tinta-suave hover:text-marea',
                )}
              >
                <span aria-hidden className={cn('text-xl leading-none', !activo && 'grayscale')}>
                  {tab.icono}
                </span>
                {tab.etiqueta}
                {tab.href === '/carrito' && hidratado && numArticulos > 0 && (
                  <span
                    className="absolute left-1/2 top-0.5 ml-2 min-w-4 rounded-full bg-coral px-1 text-center text-[10px] font-bold leading-4 text-white"
                    aria-label={`${numArticulos} artículos en el carrito`}
                  >
                    {numArticulos}
                  </span>
                )}
                {activo && (
                  <span aria-hidden className="absolute inset-x-4 top-0 h-0.5 rounded-b bg-coral" />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

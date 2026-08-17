'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';
import { useHydrated } from '@/lib/useHydrated';
import { useMareaStore, useVendedorActivo } from '@/lib/store';
import { Badge, LonjaBadge } from '@/components/ui';

const SECCIONES = [
  { href: '/vendor/catalogo', etiqueta: 'Catálogo', icono: '🐟' },
  { href: '/vendor/pedidos', etiqueta: 'Pedidos', icono: '📦' },
  { href: '/vendor/ventas', etiqueta: 'Panel de ventas', icono: '📈' },
] as const;

/**
 * Navegación lateral del panel vendedor (escritorio). Muestra el vendedor del
 * login simulado y marca la sección activa. El contador de pedidos en curso
 * lee estado persistido, así que espera a la hidratación.
 */
export function Sidebar() {
  const pathname = usePathname();
  const hidratado = useHydrated();
  const vendedor = useVendedorActivo();
  const pedidosEnCurso = useMareaStore(
    (s) =>
      s.pedidos.filter((p) => p.vendedorId === vendedor.id && p.estado !== 'entregado')
        .length,
  );

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-borde bg-white">
      <div className="border-b border-borde px-5 py-5">
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-marea">
          MAREA
        </Link>
        <p className="text-xs font-semibold uppercase tracking-wide text-tinta-suave">
          Panel vendedor
        </p>
      </div>

      <div className="flex flex-col gap-2 border-b border-borde px-5 py-4">
        <p className="font-semibold leading-snug text-tinta">{vendedor.nombre}</p>
        <LonjaBadge lonja={vendedor.lonja} className="self-start" />
        <div className="flex flex-wrap gap-1.5">
          {vendedor.verificado && <Badge tono="marea">✓ Verificado</Badge>}
          <Badge tono="hielo">Plan {vendedor.suscripcion === 'pro' ? 'Pro' : 'Básico'}</Badge>
        </div>
      </div>

      <nav aria-label="Secciones del panel" className="flex flex-1 flex-col gap-1 px-3 py-4">
        {SECCIONES.map(({ href, etiqueta, icono }) => {
          const activa = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={activa ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                activa ? 'bg-marea text-white' : 'text-tinta hover:bg-espuma',
              )}
            >
              <span aria-hidden>{icono}</span>
              <span className="flex-1">{etiqueta}</span>
              {href === '/vendor/pedidos' && hidratado && pedidosEnCurso > 0 && (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-xs font-bold',
                    activa ? 'bg-white text-marea' : 'bg-coral text-white',
                  )}
                >
                  {pedidosEnCurso}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-borde px-5 py-4">
        <Link
          href="/"
          className="text-sm font-semibold text-tinta-suave transition-colors hover:text-marea"
        >
          ← Salir del panel
        </Link>
      </div>
    </aside>
  );
}

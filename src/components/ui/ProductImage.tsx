import { cn } from '@/lib/cn';
import type { CategoriaProducto, Presentacion } from '@/lib/types';

/**
 * Sustituto de foto: la demo no lleva assets ni `next/image`. Genera un
 * gradiente de la gama marina a partir del hash del id (determinista: el mismo
 * producto siempre se ve igual, en servidor y en cliente) y lo firma con el
 * emoji de su categoría.
 */

const GRADIENTES = [
  'from-gama-1 to-gama-3',
  'from-gama-2 to-gama-5',
  'from-gama-3 to-gama-6',
  'from-gama-1 to-gama-4',
  'from-gama-2 to-gama-6',
  'from-gama-4 to-gama-6',
] as const;

const EMOJI: Record<CategoriaProducto, string> = {
  pescado_blanco: '🐟',
  pescado_azul: '🐟',
  marisco: '🦐',
  cefalopodo: '🦑',
  bivalvo: '🦪',
};

const TAMANOS = {
  sm: 'size-16 text-3xl rounded-xl',
  md: 'size-24 text-5xl rounded-2xl',
  lg: 'h-56 w-full text-7xl rounded-2xl',
} as const;

function hash(id: string): number {
  let acc = 0;
  for (let i = 0; i < id.length; i++) acc = (acc * 31 + id.charCodeAt(i)) >>> 0;
  return acc;
}

interface ProductImageProps {
  id: string;
  categoria: CategoriaProducto;
  presentacion: Presentacion;
  /** Para el texto alternativo. */
  nombre?: string;
  tamano?: keyof typeof TAMANOS;
  className?: string;
}

export function ProductImage({
  id,
  categoria,
  presentacion,
  nombre,
  tamano = 'md',
  className,
}: ProductImageProps) {
  const gradiente = GRADIENTES[hash(id) % GRADIENTES.length];

  return (
    <div
      role="img"
      aria-label={nombre ? `Imagen de ${nombre}` : 'Imagen del producto'}
      className={cn(
        'relative flex shrink-0 items-center justify-center bg-gradient-to-br',
        gradiente,
        TAMANOS[tamano],
        className,
      )}
    >
      <span aria-hidden className="drop-shadow-sm">
        {EMOJI[categoria]}
      </span>
      {presentacion === 'congelado' && (
        <span
          className="absolute right-1.5 top-1.5 rounded-full bg-white/90 px-1.5 py-0.5 text-xs font-semibold text-marea"
          title="Producto congelado"
        >
          <span aria-hidden>❄</span>
          <span className="sr-only">Congelado</span>
        </span>
      )}
    </div>
  );
}

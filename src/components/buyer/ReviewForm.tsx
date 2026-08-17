'use client';

import { useState } from 'react';
import { Button, Card, CardTitulo, Stars } from '@/components/ui';
import type { Puntuacion } from '@/components/ui';
import { useMareaStore } from '@/lib/store';

/**
 * Valoración de un pedido entregado (C10). El store rechaza valorar pedidos no
 * entregados (`addReview` devuelve `null`): este formulario solo se muestra
 * cuando procede, pero la regla vive abajo.
 */
export function ReviewForm({ pedidoId }: { pedidoId: string }) {
  const addReview = useMareaStore((s) => s.addReview);
  const [puntuacion, setPuntuacion] = useState<Puntuacion | 0>(0);
  const [comentario, setComentario] = useState('');
  const [error, setError] = useState<string | null>(null);

  const listo = puntuacion !== 0 && comentario.trim().length > 0;

  const enviar = () => {
    if (puntuacion === 0) return;
    const valoracion = addReview({ pedidoId, puntuacion, comentario: comentario.trim() });
    if (!valoracion) setError('Solo se pueden valorar pedidos entregados.');
  };

  return (
    <Card className="flex flex-col gap-3">
      <CardTitulo>¿Qué tal ha ido?</CardTitulo>
      <p className="text-sm text-tinta-suave">
        Valora este pedido: tu opinión ayuda a otros compradores de la lonja.
      </p>

      <Stars puntuacion={puntuacion} onChange={setPuntuacion} tamano="lg" />

      <label className="flex flex-col gap-1 text-sm font-semibold text-tinta">
        Comentario
        <textarea
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          rows={3}
          placeholder="¿Cómo llegó el producto? ¿Repetirías?"
          className="rounded-xl border border-borde bg-white px-3 py-2 text-sm font-normal text-tinta placeholder:text-tinta-suave/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-marea"
        />
      </label>

      {error && <p className="text-sm font-semibold text-peligro">{error}</p>}

      <Button onClick={enviar} disabled={!listo} ancho>
        Enviar valoración
      </Button>
    </Card>
  );
}

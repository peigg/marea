import { Badge, ButtonLink, Card, CardTitulo } from '@/components/ui';
import { USUARIO } from '@/data';

/**
 * Cuenta del comprador: perfil, direcciones y pago del usuario mock. Todo es
 * estático en la demo (no toca el store), así que puede renderizar en servidor.
 */
export default function CuentaPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-2xl font-semibold text-tinta">Cuenta</h1>

      <Card className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-espuma text-2xl"
        >
          👤
        </span>
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-semibold text-tinta">
            {USUARIO.nombre}
          </p>
          <p className="truncate text-sm text-tinta-suave">{USUARIO.email}</p>
          <p className="text-sm text-tinta-suave">{USUARIO.telefono}</p>
        </div>
        <Badge tono="hielo" className="ml-auto shrink-0 self-start">
          {USUARIO.tipo === 'particular' ? 'Particular' : 'Profesional'}
        </Badge>
      </Card>

      <Card className="flex flex-col gap-3">
        <CardTitulo>Mis direcciones</CardTitulo>
        <ul className="flex flex-col gap-2">
          {USUARIO.direcciones.map((direccion) => (
            <li key={direccion.id} className="rounded-xl border border-borde p-3 text-sm">
              <p className="flex items-center gap-2 font-semibold text-tinta">
                {direccion.etiqueta}
                {direccion.predeterminada && <Badge tono="espuma">Predeterminada</Badge>}
              </p>
              <p className="mt-0.5 text-tinta-suave">
                {direccion.calle} · {direccion.cp} {direccion.ciudad} ({direccion.provincia})
              </p>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="flex flex-col gap-2">
        <CardTitulo>Método de pago</CardTitulo>
        <p className="flex items-center justify-between text-sm">
          <span className="font-semibold text-tinta">
            <span aria-hidden>💳</span> {USUARIO.metodoPago.etiqueta}
          </span>
          <Badge tono="hielo">Simulado</Badge>
        </p>
      </Card>

      <Card className="flex flex-col gap-3">
        <CardTitulo>Demo</CardTitulo>
        <p className="text-sm text-tinta-suave">
          Estás navegando la demo de MAREA como {USUARIO.nombre.split(' ')[0]}. Desde la portada
          puedes cambiar de rol o reiniciar los datos.
        </p>
        <ButtonLink href="/" variante="fantasma" ancho>
          Cambiar de rol / salir
        </ButtonLink>
      </Card>
    </div>
  );
}

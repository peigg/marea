import type { Usuario } from '@/lib/types';
import { USUARIO_DEMO_ID } from './config';

/** Usuario del login simulado de la superficie comprador. */
export const USUARIO: Usuario = {
  id: USUARIO_DEMO_ID,
  nombre: 'Marta Seoane',
  email: 'marta.seoane@example.com',
  telefono: '+34 655 12 34 56',
  tipo: 'particular',
  direcciones: [
    {
      id: 'dir-coruna',
      etiqueta: 'Casa',
      calle: 'Rúa Real 42, 3.º B',
      ciudad: 'A Coruña',
      provincia: 'A Coruña',
      cp: '15003',
      predeterminada: true,
    },
    {
      id: 'dir-oleiros',
      etiqueta: 'Casa de la playa',
      calle: 'Avenida das Mariñas 118',
      ciudad: 'Oleiros',
      provincia: 'A Coruña',
      cp: '15173',
      predeterminada: false,
    },
  ],
  metodoPago: { tipo: 'tarjeta', etiqueta: 'Visa ···· 4242' },
};

export const USUARIOS: Usuario[] = [USUARIO];

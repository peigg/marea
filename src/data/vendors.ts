import type { Vendedor } from '@/lib/types';

/**
 * 6 vendedores seed: lonjas reales del Cantábrico y las rías gallegas.
 *
 * `numValoraciones` está a escala de demo (20–40) a propósito, no a escala de
 * marketplace real: la nota que se pinta combina este histórico con lo que se
 * valore durante la sesión (ver `src/lib/valoraciones.ts`), y con cientos de
 * valoraciones detrás una nueva no movería la media de forma perceptible.
 * Cada `valoracionMedia × numValoraciones` da un entero: la suma de puntuaciones
 * del histórico es coherente.
 */
export const VENDEDORES: Vendedor[] = [
  {
    id: 'ven-ribeira',
    nombre: 'Pesqueira de Ribeira S.L.',
    cif: 'B15482093',
    lonja: 'Lonja de Ribeira',
    zona: 'Ría de Arousa (A Coruña)',
    descripcion:
      'Cuatro generaciones descargando en Ribeira. Pescado blanco de pincho y pulpo de la ría, subastado por la mañana y en tu cocina por la tarde.',
    verificado: true,
    ibanEnmascarado: 'ES·· ···· ···· ···· 4471',
    valoracionMedia: 4.8,
    numValoraciones: 35,
    comisionPct: 12,
    suscripcion: 'pro',
  },
  {
    id: 'ven-barbanza',
    nombre: 'Mariscos do Barbanza',
    cif: 'B36774120',
    lonja: 'Lonja de Cambados',
    zona: 'Ría de Arousa (Pontevedra)',
    descripcion:
      'Marisqueo a flote y a pie en la ría de Arousa. Almeja fina, vieira y navaja seleccionadas a mano por las mariscadoras de Cambados.',
    verificado: true,
    ibanEnmascarado: 'ES·· ···· ···· ···· 8802',
    valoracionMedia: 4.7,
    numValoraciones: 30,
    comisionPct: 12,
    suscripcion: 'pro',
  },
  {
    id: 'ven-burela',
    nombre: 'Peixes de Burela',
    cif: 'B27310558',
    lonja: 'Lonja de Burela',
    zona: 'A Mariña (Lugo)',
    descripcion:
      'Puerto bonitero por excelencia. Bonito del norte capturado uno a uno con caña y cebo vivo, más pescado azul de cerco de la costa lucense.',
    verificado: true,
    ibanEnmascarado: 'ES·· ···· ···· ···· 1936',
    valoracionMedia: 4.6,
    numValoraciones: 25,
    comisionPct: 11,
    suscripcion: 'basico',
  },
  {
    id: 'ven-celeiro',
    nombre: 'Celeiro Mar S.C.',
    cif: 'F27455091',
    lonja: 'Lonja de Celeiro',
    zona: 'Viveiro (Lugo)',
    descripcion:
      'La merluza del pincho de Celeiro con su marchamo de calidad, y el marisco de roca del Cantábrico: nécora, centolla y bogavante vivos.',
    verificado: true,
    ibanEnmascarado: 'ES·· ···· ···· ···· 5510',
    valoracionMedia: 4.9,
    numValoraciones: 40,
    comisionPct: 14,
    suscripcion: 'pro',
  },
  {
    id: 'ven-aviles',
    nombre: 'Rula de Avilés Selección',
    cif: 'B33928471',
    lonja: 'Rula de Avilés',
    zona: 'Avilés (Asturias)',
    descripcion:
      'Lo mejor de la rula avilesina cada madrugada: pixín, xarda y salmonete de roca, elegidos pieza a pieza en la puja.',
    verificado: true,
    ibanEnmascarado: 'ES·· ···· ···· ···· 2264',
    valoracionMedia: 4.5,
    numValoraciones: 22,
    comisionPct: 10,
    suscripcion: 'basico',
  },
  {
    id: 'ven-cudillero',
    nombre: 'Cudillero Fresco',
    cif: 'B33017655',
    lonja: 'Lonja de Cudillero',
    zona: 'Cudillero (Asturias)',
    descripcion:
      'Pescado de pincho de la flota de bajura pixueta, oricios en temporada y una línea de congelado a bordo para tenerlo todo el año.',
    verificado: true,
    ibanEnmascarado: 'ES·· ···· ···· ···· 7318',
    valoracionMedia: 4.4,
    numValoraciones: 20,
    comisionPct: 11,
    suscripcion: 'basico',
  },
];

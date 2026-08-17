import { redirect } from 'next/navigation';

/** El panel no tiene portada propia: la sección de trabajo diaria es el catálogo. */
export default function VendorIndex() {
  redirect('/vendor/catalogo');
}

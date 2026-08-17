import { Sidebar } from '@/components/vendor/Sidebar';

/**
 * Shell de escritorio del panel vendedor: sidebar fija a la izquierda y área de
 * contenido con ancho de lectura cómodo. La superficie comprador es móvil; esta
 * es la única zona pensada para pantalla grande.
 */
export default function VendorLayout({ children }: LayoutProps<'/vendor'>) {
  return (
    <div className="flex flex-1">
      <Sidebar />
      <main className="min-w-0 flex-1 px-6 py-8 lg:px-10">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">{children}</div>
      </main>
    </div>
  );
}

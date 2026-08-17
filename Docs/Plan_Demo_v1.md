# Plan Demo MAREA v1 — DECISIONES APROBADAS POR PABLO (2026-08-17)

Plan del agente PLANIFICADOR (plan-demo), aprobado por Pablo sin cambios. Es la fuente de verdad para los writers; cualquier desviación se marca como `TODO` y se consulta a MAIN.

## BLOQUE 1 — Decisiones de diseño

### 1.1 Identidad visual — "Atlántico"
- Paleta: primario **azul atlántico** `#0B4A63`, acento **coral salmón** `#F26B4E` (CTAs), fondos **hielo** `#F5F9FA` y **espuma** `#DDF0EA`, tinta `#0F2430`. Estados de pedido: confirmado `#2779A7`, preparando `#D97706`, en camino `#0E7490`, entregado `#15803D`. Todo como tokens en `@theme` de Tailwind 4, nunca hex sueltos en componentes.
- Tipografía (next/font/google): **Manrope** UI/cuerpo + **Fraunces** display/títulos. Cargadas una vez en root layout, conectadas a `--font-sans`/`--font-display` en `@theme`.
- Tono: español llano, cercano, "del mar a tu mesa"; la lonja de origen siempre como badge protagonista.

### 1.2 Estado — Zustand + middleware `persist` (localStorage)
Un único store compartido entre las dos superficies. `persist` con `skipHydration: true`. Slices en archivos separados. Única dependencia nueva del proyecto: `zustand` (la instala F0; los writers de F1 NO tocan `package.json`).

### 1.3 Imágenes — componente `<ProductImage>`
Gradiente de 2 tonos derivado determinísticamente del hash del id (gama azul/verde-mar) + emoji por categoría (🐟 pescado, 🦐 marisco, 🦑 cefalópodo, 🦪 bivalvo) + badge ❄ si congelado. Sin assets, sin `next/image`.

## BLOQUE 2 — Arquitectura

### 2.1 Árbol de rutas
Un SOLO root layout. Route group `(buyer)` para URLs limpias; `/vendor` como segmento real.

```
src/app/
├── layout.tsx                     ← root (fuentes, metadata MAREA)      [F0]
├── globals.css                    ← tokens @theme                       [F0]
├── page.tsx                       ← "/" selector de rol (login simulado)
│                                     + botón "Reiniciar demo"           [F0]
├── (buyer)/                                                        [Writer A]
│   ├── layout.tsx                 ← shell móvil max-w-md + TabBar 5 tabs
│   ├── inicio/page.tsx            ← destacados/ofertas + accesos a buscadores
│   ├── buscar/page.tsx            ← 2 modos (productos|proveedores) + filtros
│   ├── producto/[id]/page.tsx     ← ficha + añadir al carrito
│   ├── vendedor/[id]/page.tsx     ← tienda del proveedor
│   ├── carrito/page.tsx           ← regla vendedor único
│   ├── checkout/page.tsx          ← dirección + franja + pago simulado
│   ├── confirmacion/[id]/page.tsx
│   ├── pedidos/page.tsx           ← activo + historial + recompra
│   ├── pedidos/[id]/page.tsx      ← timeline 4 estados + valoración
│   └── cuenta/page.tsx            ← perfil, direcciones, pago (mock)
└── vendor/                                                         [Writer B]
    ├── layout.tsx                 ← shell desktop con sidebar
    ├── page.tsx                   ← redirect a /vendor/catalogo
    ├── catalogo/page.tsx          ← tabla + edición rápida precio/stock/disponible
    ├── catalogo/nuevo/page.tsx    ← alta de producto
    ├── pedidos/page.tsx           ← entrantes + acciones de avance de estado
    └── ventas/page.tsx            ← histórico, comisiones, liquidaciones, KPIs
```

Next 16: páginas interactivas = client components; `params` es Promise (`await params`); usar helpers tipados (`LayoutProps`, `PageProps`); `npx tsc --noEmit` requiere `npm run build` previo (genera `.next/types`).

### 2.2 Design system compartido (F0, `src/components/ui/`)
`Button` (primario/secundario/fantasma/peligro), `Card`, `Badge` + `LonjaBadge`, `StatusBadge` + `StatusTimeline` (4 estados con tokens), `ProductImage`, `EmptyState`, `Modal`, `Stars` (lectura y edición).
Buyer-only (`src/components/buyer/`, Writer A): TabBar, ProductCard, VendorCard, QuantityStepper, FilterChips, CartLineItem, CheckoutSummary, ReviewForm.
Vendor-only (`src/components/vendor/`, Writer B): Sidebar, StatCard, OrderRow, ProductForm, CatalogTable.

### 2.3 Tipos TypeScript (`src/lib/types.ts`, F0)

```ts
export type EstadoPedido = 'confirmado' | 'preparando' | 'en_camino' | 'entregado';
export type Presentacion = 'fresco' | 'congelado';
export type CategoriaProducto = 'pescado_blanco' | 'pescado_azul' | 'marisco' | 'cefalopodo' | 'bivalvo';
export type UnidadVenta = 'kg' | 'pieza' | 'bandeja';

export interface Direccion { id: string; etiqueta: string; calle: string; ciudad: string; provincia: string; cp: string; predeterminada: boolean; }

export interface Usuario {
  id: string; nombre: string; email: string; telefono: string;
  tipo: 'particular' | 'profesional';           // B2B futuro, ya en el modelo
  direcciones: Direccion[];
  metodoPago: { tipo: 'tarjeta' | 'bizum'; etiqueta: string }; // "Visa ···· 4242"
}

export interface Vendedor {
  id: string; nombre: string; cif: string;
  lonja: string; zona: string;                   // "Lonja de Ribeira", "Ría de Arousa (A Coruña)"
  descripcion: string;
  verificado: boolean; ibanEnmascarado: string;
  valoracionMedia: number; numValoraciones: number;
  comisionPct: number;                           // regla 2: la comisión vive en los datos
  suscripcion: 'basico' | 'pro';
}

export interface Producto {
  id: string; vendedorId: string;
  especie: string; nombreComercial: string; nombreCientifico: string;
  presentacion: Presentacion; categoria: CategoriaProducto;
  formato: string;                               // "Pieza entera 1,5–2 kg", "Bandeja 500 g"
  unidadVenta: UnidadVenta; pesoAproxKg: number; // peso por unidad de venta
  precio: number;                                // € por unidadVenta — solo de src/data (regla 2)
  stock: number;                                 // unidades disponibles hoy
  disponibleHoy: boolean;
  lonjaOrigen: string;                           // regla 3: obligatorio, nunca opcional
  destacado?: boolean; etiquetaOferta?: string;
}

export interface LineaPedido {
  productoId: string; nombreComercial: string;   // snapshot para histórico
  cantidad: number; unidad: UnidadVenta; precioUnitario: number; subtotal: number;
}

export interface Pedido {
  id: string;                                    // "PED-2026-0001"
  usuarioId: string; vendedorId: string;         // UNO solo (regla 1)
  estado: EstadoPedido;
  historialEstados: { estado: EstadoPedido; fecha: string }[];
  lineas: LineaPedido[];
  direccionEntrega: Direccion; franjaHoraria: string; // "Mañana 10:00–14:00"
  subtotal: number; gastosEnvio: number; total: number;
  comisionPct: number; comisionImporte: number;
  creadoEl: string;                              // ISO
}

export interface Pago {
  id: string; pedidoId: string; importe: number;
  estado: 'pagado' | 'pendiente_liquidacion' | 'liquidado';
  transaccionId: string; liquidacionVendedor: number; // importe − comisión
}

export interface Valoracion {
  id: string; pedidoId: string; usuarioId: string; vendedorId: string;
  productoId?: string; puntuacion: 1 | 2 | 3 | 4 | 5; comentario: string; fecha: string;
}
```

Parámetros de negocio en `src/data/config.ts` (regla 2 — "el backend manda"): `COMISION_B2C_PCT = 12`, `GASTOS_ENVIO = 4.95`, `ENVIO_GRATIS_DESDE = 60`, `FRANJAS_HORARIAS = ['Mañana 10:00–14:00', 'Tarde 17:00–21:00']`, `CUOTA_SUSCRIPCION = { basico: 29, pro: 79 }`. Ningún componente los hardcodea.

### 2.4 Contenido de los mocks (`src/data/`)
**6 vendedores** (verificados, comisión 10–14%): 1) Pesqueira de Ribeira S.L. — Lonja de Ribeira, Ría de Arousa (A Coruña), pescado blanco de pincho; 2) Mariscos do Barbanza — Lonja de Cambados (Pontevedra), marisco y bivalvos; 3) Peixes de Burela — Lonja de Burela, A Mariña (Lugo), bonito y merluza; 4) Celeiro Mar S.C. — Lonja de Celeiro, Viveiro (Lugo), merluza del pincho de Celeiro; 5) Rula de Avilés Selección — Rula de Avilés (Asturias), pixín, xarda, salmonete; 6) Cudillero Fresco — Lonja de Cudillero (Asturias), pescado de pincho, oricios y congelados.

**~30 productos** (5/vendedor, nombre comercial + científico + precios 2026 realistas): merluza del pincho (Merluccius merluccius, 16–19 €/kg), pulpo de la ría (Octopus vulgaris, 14), percebe (Pollicipes pollicipes, 75), nécora (Necora puber, 28), centolla (Maja squinado, 24), bogavante (Homarus gammarus, 42), almeja fina (Ruditapes decussatus, 32), vieira (Pecten maximus, 22), zamburiña (12), navaja (16), mejillón de batea (3,5), bonito del norte (Thunnus alalunga, 12), sardina (5), bocarte (7), xarda (4), rape/pixín (Lophius piscatorius, 15), rodaballo salvaje (27), lubina salvaje (24), lenguado (22), salmonete de roca (18), calamar de potera (18), chipirones (18), oricio (11), berberecho (12) + congelados: langostino (12), pota limpia (7), lomos de bacalao (14), ventresca de bonito (16), anillas de calamar (9), pulpo cocido (19). 4–6 con `destacado: true`, 2–3 con `etiquetaOferta`.

**1 usuario** (Marta Seoane, 2 direcciones — A Coruña centro y Oleiros —, Visa enmascarada). **5 pedidos seed** repartidos entre vendedores y los 4 estados (2 entregados con valoración). **~8 valoraciones** (4–5 estrellas creíbles, alguna de 3).

### 2.5 Interactividad sin backend
- Store Zustand único (`src/lib/store.ts`) con 4 slices — `session` (rol activo; vendedor demo fijo: Pesqueira de Ribeira), `catalog` (seed + altas/ediciones vendor), `cart` (líneas + vendedorId activo), `orders` (seed + creados en demo). Persistido con `persist` en localStorage (key `marea-demo-v1`, `skipHydration: true` + rehidratación en `StoreHydration` client component montado en root layout; los componentes usan `useHydrated()` y muestran skeleton hasta hidratar — sin mismatch SSR).
- Compartición entre superficies: misma SPA y mismo localStorage — pedido creado en checkout comprador aparece en /vendor/pedidos al navegar (misma pestaña) o al refrescar (dos pestañas).
- Acciones: `addToCart(productoId, cantidad)` — si hay otro vendedor devuelve conflicto y la UI abre modal "un pedido, un vendedor" con opción de vaciar (regla 1 vive en el store, no en la UI); `checkout(direccionId, franja)` — crea Pedido 'confirmado' + Pago simulado, decrementa stock, vacía carrito; `advanceOrder(pedidoId)` — siguiente estado + anota historialEstados (vendor con botones; el seguimiento del comprador incluye botón discreto "▸ Simular avance (demo)"); `addProduct`/`updateProduct`/`toggleDisponibleHoy` (vendor); `addReview` (solo entregados). Botón "Reiniciar demo" en `/` limpia localStorage y vuelve al seed.

## BLOQUE 3 — Fases y reparto

### F0 — Fundaciones (Writer B, rama `feature/foundations`, merge a `main` ANTES de abrir las otras dos ramas)
Archivos: `package.json` (única instalación: `zustand`), `src/app/layout.tsx` (Manrope/Fraunces, metadata MAREA), `src/app/globals.css` (tokens `@theme`), `src/app/page.tsx` (selector de rol + reiniciar demo), `src/lib/types.ts`, `src/lib/store.ts` (slices + persist + acciones de 2.5), `src/lib/useHydrated.ts`, `src/lib/format.ts` (EUR, kg, fechas es-ES), `src/data/` completo (config, vendors, products, orders, users, reviews, index), `src/components/ui/` completo (2.2), `src/components/StoreHydration.tsx`. Validación: `npm run build` + `npx tsc --noEmit` en verde.

### F1 — Superficies en paralelo (cero archivos en común)
Ninguno toca después de F0: `package.json`, root layout, `globals.css`, `src/lib/`, `src/data/`, `src/components/ui/` — si necesitan un cambio ahí, lo piden a MAIN.
- **Writer A — `feature/buyer`**: todo `src/app/(buyer)/` + `src/components/buyer/`. Orden: layout+TabBar → inicio → buscar+ficha+tienda → carrito+checkout+confirmación → pedidos+seguimiento+valoración → cuenta.
- **Writer B — `feature/vendor`**: todo `src/app/vendor/` + `src/components/vendor/`. Orden: layout+sidebar → catálogo+alta/edición → pedidos entrantes+avance de estado → panel de ventas.

### F2 — Integración (MAIN)
Merge de `feature/buyer` y luego `feature/vendor`, `npm run build` final y smoke E2E antes de los reviewers ciegos.

### Criterios de aceptación — COMPRADOR (C1–C12)
- **C1**: En `/`, "Entrar como comprador" lleva a `/inicio`; se ve barra inferior con 5 tabs (Inicio, Buscar, Carrito, Pedidos, Cuenta) que navegan y marcan el tab activo.
- **C2**: Inicio muestra productos destacados/ofertas; **cada** card de producto de la demo muestra su lonja o zona de origen.
- **C3**: En Buscar (modo productos), filtrar por texto/especie, fresco/congelado y zona/lonja actualiza resultados sin recargar; los precios coinciden con los de la ficha.
- **C4**: En Buscar (modo proveedores) aparecen 6 vendedores con zona y valoración media; tocar uno abre su tienda con su catálogo completo y solo sus productos.
- **C5**: La ficha de producto muestra nombre comercial, nombre científico, presentación (fresco/congelado), formato, precio y lonja de origen, y permite elegir cantidad y añadir al carrito.
- **C6**: Con un producto del vendedor X en el carrito, añadir uno del vendedor Y muestra un bloqueo que ofrece vaciar el carrito; "vaciar y añadir" deja solo el producto de Y; cancelar no modifica nada.
- **C7**: El checkout permite elegir dirección (de las del usuario mock) y franja horaria, y muestra subtotal, gastos de envío y total aritméticamente coherentes con las líneas del carrito.
- **C8**: Confirmar el pago simulado crea un pedido con identificador visible en estado "confirmado", muestra pantalla de confirmación y vacía el carrito.
- **C9**: En Pedidos, el pedido recién creado aparece como activo con timeline de 4 estados; su estado puede avanzar (desde el panel vendedor o con el control de simulación) y el timeline lo refleja.
- **C10**: En un pedido entregado se puede valorar con estrellas y comentario; la valoración queda registrada (visible en el historial del pedido o en la ficha del vendedor).
- **C11**: El historial muestra pedidos anteriores (incluidos los seed) y un botón de recompra que vuelve a llenar el carrito con productos de ese mismo vendedor.
- **C12**: Tras recargar (F5) en cualquier ruta del comprador, el carrito y los pedidos creados se conservan y la consola no muestra errores de hidratación.

### Criterios de aceptación — VENDOR (V1–V10)
- **V1**: En `/`, "Panel vendedor" lleva a `/vendor` con layout de escritorio: sidebar con Catálogo, Pedidos y Panel de ventas, y el nombre del vendedor simulado visible.
- **V2**: Catálogo lista solo los productos del vendedor logueado, con precio, stock, presentación, disponibilidad hoy y lonja de origen.
- **V3**: El alta de producto (especie, nombres comercial y científico, presentación, formato, precio, stock, lonja) lo añade al catálogo vendor y aparece también en la búsqueda de la superficie comprador.
- **V4**: Editar precio o stock, o desactivar "disponible hoy", se refleja en la superficie comprador (precio nuevo en ficha; producto no disponible marcado o excluido).
- **V5**: Pedidos entrantes lista los pedidos de este vendedor con estado, líneas, franja y total, incluyendo los creados durante la demo desde la superficie comprador.
- **V6**: Cada pedido ofrece solo la acción de su estado (confirmado→"Preparar", preparando→"En camino", en camino→"Entregado"); ejecutarla actualiza el estado y el timeline del comprador; un pedido entregado no ofrece más acciones.
- **V7**: El panel de ventas muestra, por pedido del histórico, el total, la comisión aplicada (% y €) y la liquidación neta, aritméticamente coherentes entre sí.
- **V8**: El panel de ventas muestra tarjetas resumen (ventas totales, nº de pedidos, ticket medio, valoración media) coherentes con los pedidos listados.
- **V9**: Las valoraciones recibidas por el vendedor (puntuación y comentario) son visibles en el panel.
- **V10**: Tras recargar `/vendor` (F5), los productos añadidos y los estados avanzados durante la demo se conservan.

## BLOQUE 4 — Riesgos (resumen)
- Nº1 técnico: hidratación SSR + localStorage en Next 16 → `skipHydration` + `useHydrated` + skeletons (C12/V10).
- Dos pestañas no se sincronizan en vivo; la demo se guía en una pestaña o con F5.
- `npx tsc --noEmit` requiere `npm run build` previo (`.next/types`).
- `next dev` regenera el bloque agent-rules de `AGENTS.md` — commitearlo.
- Huecos del esquema rellenados con decisiones de demo: franjas/envío inventados, `unidadVenta`+`pesoAproxKg` para el problema del peso aproximado del fresco, stock decrementa al confirmar, valoración media seed fija.
- Nada de esto vale para la versión real: precio/stock/comisión deberán vivir en backend; comisión 12% es inventada; sin pasarela, verificación ni multi-tenancy.

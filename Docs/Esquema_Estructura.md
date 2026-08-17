# Esquema de estructura — Marketplace de pescado y marisco

Documento de trabajo para arrancar el desarrollo. No es un encargo cerrado: es la base sobre la que construir, discutir y adaptar. Todo lo marcado como "regla" es lo que sostiene el negocio; todo lo demás es punto de partida.

---

## 1. Mapa de navegación (app comprador)

```
Onboarding
├── Registro / login
└── Ubicación de entrega

Tab: Inicio
├── Destacados / ofertas del día
└── Accesos directos a los dos buscadores

Tab: Buscar
├── Buscador de productos (filtros: especie, fresco/congelado, precio, zona/lonja, disponible hoy)
├── Buscador de proveedores (filtros: zona, tipo de producto, valoración)
├── Ficha de producto → añadir al carrito
└── Tienda del proveedor (catálogo completo de ese vendedor)

Tab: Carrito
├── Carrito (regla: un único vendedor por pedido)
├── Checkout (dirección, franja horaria)
├── Pago
└── Confirmación

Tab: Pedidos
├── Seguimiento del pedido activo (confirmado → preparando → en camino → entregado)
├── Historial + recompra rápida
└── Valoración post-compra (producto y vendedor)

Tab: Cuenta
├── Perfil
├── Direcciones
├── Métodos de pago
└── Notificaciones
```

## 2. Mapa de navegación (panel vendedor — web)

```
Alta y verificación (documentación, lonja, IBAN)
├── Catálogo (alta/edición de producto, stock diario)
├── Pedidos entrantes (confirmar, marcar preparado)
└── Panel de ventas (histórico, comisiones, liquidaciones)
```

## 3. Mapa de navegación (panel admin — interno)

```
├── Verificación de empresas vendedoras
├── Gestión de comisiones y planes de suscripción
├── Operaciones (pedidos en curso, incidencias logísticas)
└── Reporting (GMV, altas, comisiones generadas)
```

---

## 4. Modelo de datos — entidades principales

| Entidad | Campos clave | Relación |
|---|---|---|
| **Usuario** | id, nombre, email, teléfono, direcciones[], método de pago, tipo (particular / futuro profesional) | 1—N con Pedido |
| **Vendedor** | id, nombre, CIF, lonja/zona, documentación sanitaria, IBAN, estado de verificación, valoración media | 1—N con Producto y Pedido |
| **Producto** | id, vendedor_id (FK), especie, nombre comercial, nombre científico, presentación (fresco/congelado), formato, peso, precio, stock/disponibilidad diaria, lonja de origen, fotos[] | N—1 con Vendedor |
| **Pedido** | id, usuario_id (FK), vendedor_id (FK) — **uno solo**, estado, dirección de entrega, franja horaria, total, comisión aplicada | 1—N con LineaPedido, 1—1 con Pago |
| **LineaPedido** | pedido_id (FK), producto_id (FK), cantidad, precio unitario | N—1 con Pedido y Producto |
| **Pago** | id, pedido_id (FK), importe, estado, id de transacción en pasarela, liquidación al vendedor | 1—1 con Pedido |
| **Valoración** | id, pedido_id (FK), usuario_id (FK), vendedor_id (FK), producto_id (opcional), puntuación, comentario | N—1 con Pedido |

**Nota de diseño:** aunque la Beta sea solo B2C, el campo `tipo` en Usuario y un futuro campo `condiciones_comerciales` en Vendedor deberían contemplarse desde el modelo, aunque no se usen todavía — evita rehacer el esquema cuando lleguéis a la fase B2B.

---

## 5. Recursos / endpoints principales de la API

| Recurso | Endpoints orientativos |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login` |
| Catálogo (público) | `GET /products` (con filtros por query params), `GET /products/:id`, `GET /vendors`, `GET /vendors/:id`, `GET /vendors/:id/products` |
| Pedido | `POST /orders`, `GET /orders/:id`, `PATCH /orders/:id/status` |
| Pago | `POST /payments/intent`, `POST /payments/webhook` |
| Valoraciones | `POST /reviews` |
| Panel vendedor | `POST /vendor/products`, `PATCH /vendor/products/:id`, `GET /vendor/orders` |
| Panel admin | `POST /admin/vendors/:id/verify`, `GET /admin/reports` |

La regla de fondo: **app y web deben golpear exactamente los mismos endpoints públicos** (catálogo, pedido, pago). Ninguno de los dos clientes debe tener lógica de negocio propia, solo consumir la API.

---

## 6. Reglas de negocio que el modelo debe respetar sí o sí

- Un pedido = un único vendedor. No se permite mezclar productos de distintas empresas en el mismo `Pedido`.
- El precio, el stock y la comisión viven siempre en el backend — nunca se calculan ni se cachean en el cliente (app o web).
- Todo `Producto` requiere lonja/zona de origen: es el eje de la propuesta de valor, no un campo opcional.
- En la web, el checkout (creación real del `Pedido` con pago) queda bloqueado sin login desde app; el resto del catálogo es libre para SEO.
- Ingresos = comisión por transacción (sobre el `Pedido`) + suscripción del `Vendedor` (fuera del ciclo de pedido, es un cobro periódico aparte).

---

## 7. Por dónde empezar

1. Modelo de datos + endpoints de catálogo y pedido (secciones 4 y 5) — todo lo demás depende de esto.
2. Panel vendedor mínimo (alta de producto, ver pedidos) — sin esto no hay catálogo que mostrar en la app.
3. App comprador: buscador de productos y de proveedores, ficha, carrito, checkout, pago.
4. Web pública: mismo catálogo, login, checkout capado.
5. Piloto con 3-5 vendedores reales antes de abrir a más público.

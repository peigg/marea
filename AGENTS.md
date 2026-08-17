<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# MAREA — Demo marketplace de pescado y marisco

Demo navegable con datos mock del marketplace MAREA (pescado y marisco fresco/congelado con origen en lonja). **Sin backend**: todo el estado vive en el cliente sobre una capa de datos mock centralizada. Objetivo: enseñar la experiencia comprador + panel vendedor a stakeholders.

## Fuentes de verdad funcionales

- `Docs/Esquema_Estructura.md` — mapas de navegación, modelo de datos, reglas de negocio.
- `Docs/MAREA_Bases_Negocio.docx` (+ `_extraido.txt`) — visión, modelo de ingresos, alcance Beta, riesgos.

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS. Una sola codebase, `src/` con alias `@/*`. Antes de escribir código, leer las guías en `node_modules/next/dist/docs/` (ver aviso arriba).
- Datos mock en `src/data/` (vendedores, productos, pedidos, usuario). Sin base de datos, sin auth real (login simulado).
- Dos superficies:
  - **Comprador** (móvil-first, 5 tabs): Inicio, Buscar, Carrito, Pedidos, Cuenta.
  - **Panel vendedor** (`/vendor`, desktop): Catálogo, Pedidos entrantes, Panel de ventas.
  - Panel admin: fuera de alcance de la demo.

## Reglas de negocio que la demo DEBE respetar

1. **Un pedido = un único vendedor.** El carrito bloquea mezclar vendedores (ofrece vaciar carrito).
2. **Precio, stock y comisión salen solo de `src/data/`** (simula "el backend manda"). Ningún componente los calcula ni los cachea por su cuenta.
3. **Todo producto muestra su lonja/zona de origen.** Es el eje de la propuesta de valor, nunca opcional.
4. Estados de pedido: confirmado → preparando → en camino → entregado.

## Método de trabajo

Ciclo **planner → writer → reviewer** con la sesión principal como MAIN/team-lead:
- Los agentes no se comunican entre sí; todo pasa por MAIN.
- El plan se aprueba con Pablo antes de implementar ("DECISIONES APROBADAS POR PABLO").
- Writers trabajan en ramas (`feature/*`), nunca commit directo a `main`; validan con `npm run build` + `npx tsc --noEmit` en foreground antes de reportar.
- Reviewers son **adversariales y ciegos**: reciben solo los criterios de aceptación del plan, nunca los informes del writer. Veredicto APROBADO/RECHAZADO con tabla criterio → PASS/FAIL → evidencia. No arreglan nada.

## Tareas

`TASKS.md` es la fuente de verdad de tareas del proyecto.

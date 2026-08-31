# MAREA

A clickable demo of a seafood marketplace with fish-market (lonja) traceability, covering the full flow on two surfaces: a mobile-first buyer app (5 tabs, from catalog to delivered order) and a desktop vendor panel (catalog, incoming orders, sales with settlement). Built as pre-sales material to show stakeholders the experience before committing budget to a real build.

Live demo: [marea-flame.vercel.app](https://marea-flame.vercel.app)

The demo is the visible part. The repository is the actual case study: it documents a multi-agent working method (a plan with formal acceptance criteria written before the code, parallel writers in git worktrees, blind adversarial reviewers) executed start to finish in one afternoon. See "The method" and "Where to look in the history" below.

## What this is not

There is no backend (the endpoints exist in docs, not in code), login is a role selector, payments are fake, persistence is localStorage, the vendor panel serves one fixed vendor, and there is no admin panel. There are 0 automated tests; validation was tsc, build, manual smoke and the agent review rounds. The plan states it without makeup: "Nada de esto vale para la versión real" ("none of this is valid for the real version").

## Getting started

```bash
npm i
npm run dev
```

No API keys, no environment variables, no external services. Everything runs on a centralized mock data layer. Open [http://localhost:3000](http://localhost:3000).

Known issue: `next/font/google` downloads fonts at build time, so `npm run build` needs network access and can fail offline. The fix would be `next/font/local`; it is left as is on purpose.

## Numbers

From zero to a deployed demo in 3 h 54 min of wall-clock time (August 17, 2026, 13:46 to 17:40). 34 commits, all that day. Plan approved at +0:26, foundations merged at +0:49, both surfaces built in parallel by +2:40, first build and smoke at +2:41, three review rounds closed at +3:45, Vercel deploy at +3:54.

5,781 LOC in `src/`, 67 files, 17 routes, 24 components, 4 production dependencies. Mock data: 6 real Galician and Asturian fish markets as vendors, 31 products with scientific names, seed orders in all 4 order states, and business parameters in one place (12% commission, 4.95 EUR shipping, free over 60 EUR).

## The method

Written before the code:

- `AGENTS.md` defines the rules: a planner, writer, reviewer cycle where agents never talk to each other. Everything goes through the main session.
- The plan (185 lines, approved 26 minutes after the scaffold) fixed the palette, the types for the 8 entities, the file split per writer, and 22 numbered acceptance criteria written as observable checks. Those criteria are the only thing the reviewers ever saw.

Execution:

- Two writers built the buyer app and the vendor panel simultaneously (1 h 47 min) in separate git worktrees branched from the same commit, with zero shared files by contract. Touching shared code required asking the main session first.
- Reviewers were blind and adversarial: they received the acceptance criteria, never the writer's report, and returned an APPROVED or REJECTED verdict with a criterion by criterion PASS/FAIL table plus evidence. They fix nothing.
- Three review rounds: round 1 passed 22/22 criteria but raised 4 medium findings, round 2 was REJECTED with 2 new findings, round 3 approved. The rejection is the point. None of the findings were "it does not work"; they were cross-screen inconsistencies that the writer who just wrote the code does not see and a blind reviewer checking screens against criteria does.

## Where to look in the history

- `41bcb8a` fix(checkout): the most serious finding. `checkout()` only checked that a product existed, so if the vendor pulled stock from the panel the order closed anyway, and `Math.max(0, ...)` masked the negative stock instead of preventing it. The fix revalidates every line against the live catalog before charging, aborts without touching state, and returns the offending product so the UI can name it.
- `ab31e70` fix(store): persisted state from an earlier visit rehydrated old arrays and silently hid the previous hotfixes. Fixed by bumping `persist` to version 2 with no migration, discarding v1 state. This is the bug behind the round 2 rejection.
- `db86431` and `219af3a`: the two-parent merges that reintegrated the buyer and vendor worktrees.
- The 7 hotfix commits carry symptom, root cause and decision in the message.
- Branches `feature/foundations`, `feature/buyer`, `feature/vendor` and `fix/media` are pushed on purpose. The branch topology is part of the evidence.

## Architecture notes

Next.js 16 (App Router) + React 19 + TypeScript 5 + Tailwind 4 + Zustand 5, one codebase with a route group `(buyer)` for the mobile shell and `/vendor` for the desktop shell.

- One Zustand store with 4 slices (session, catalog, cart, orders) shared by both surfaces, persisted to localStorage with `version`, `partialize` and `skipHydration`, plus `useSyncExternalStore` to avoid SSR hydration flashes.
- Business rules live in the store and `src/lib/`, never in the UI. `addToCart` returns `{ok: false, motivo: ...}` without mutating anything (one order, one vendor). Order creation is a single atomic `set`.
- Money arithmetic lives in one module (`pricing.ts`), order to payment states in one table, vendor ratings in one source. All three modules exist because reviewer findings forced them.
- No images: deterministic gradients hashed from the product id plus a category emoji.

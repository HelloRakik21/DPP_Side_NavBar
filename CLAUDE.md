# DigiProd Pass prototype

Front-end replica of DigiProd Pass (CAM and REO admin panels), used to design UX changes from Jira tickets.

Before building or changing any screen, read `docs/DESIGN_SYSTEM.md`. It lists the components, table, modal, drawer, toast and tooltip patterns, and the rules from the product designer (Raka). New work must reuse those components exactly. Never redesign. Extend a component with a prop or variant instead.

- Stack: Vite, React 19, TypeScript, Tailwind v4 (`@theme inline` tokens in `src/index.css`), framer-motion, zustand persist (`src/features/app/store.ts`, key `dpp-app-v2`), HashRouter (`/reo/*`, `/cam/*`).
- `cn` has no tailwind-merge, so change looks through variant or tone props, never through conflicting classes.
- Check with `npx tsc -b && npm run build`.

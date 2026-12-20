# DPP prototype

Front-end replica of the DPP system for designing changes from Jira tickets. No backend:
anything entered is saved in the browser and shows up on every screen that reads it.

```bash
npm install
npm run dev
```

## Where things live

| Path | What it is |
| --- | --- |
| `src/styles/tokens.css` | Design tokens (colors, radius, spacing, type). Map the Figma design system here. |
| `src/components/ui/` | Reusable components: Button, Input, Select, Card, Badge, Modal, Toast |
| `src/components/layout/` | App shell: side nav, top bar. Modules are listed in `navConfig.ts`. |
| `src/store/useAppStore.ts` | Local data layer (Zustand + localStorage). One collection per module. |
| `src/pages/` | One file per screen |
| `src/lib/motion.ts` | Shared micro-interaction presets |

## Adding a module

1. Add a collection and actions to `useAppStore.ts`.
2. Create the screen in `src/pages/`.
3. Add it to `navConfig.ts` and a route in `App.tsx`.

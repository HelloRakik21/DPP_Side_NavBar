# DPP prototype (DigiProd Pass)

Front-end replica of the DigiProd Pass passport set-up flow, built from the DPP Figma file.
No backend: whatever is entered is kept in the browser and shows up wherever the real
system would show it (for example, the live passport preview).

```bash
npm install
npm run dev
```

## Where things live

| Path | What it is |
| --- | --- |
| `src/styles/tokens.css` | Figma variables (colours, radius, shadows, fonts) |
| `src/components/ui/` | Reusable components from the design system: Button, IconButton, Badge, Input, Textarea, FileInput, Select, MultiSelect, Checkbox, Radio, Switch, RichText, InfoTip, Modal, Toast |
| `src/components/layout/` | Navbar, StepNav (side navigation of the set-up flow), CardHeader, DppLogo |
| `src/features/passport/store.ts` | Passport data (Zustand + localStorage) |
| `src/features/passport/steps/` | One file per set-up step (Layout & Preview, Add Data, …) |
| `src/features/passport/preview/` | Public passport page and the scaled desktop/mobile preview |

Icons are Hugeicons (`@hugeicons/core-free-icons`), the same set used in Figma.

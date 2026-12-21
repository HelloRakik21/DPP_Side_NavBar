# DPP design system: how to build any new screen

This is the rulebook for every Jira ticket or new screen in the DigiProd Pass prototype.
Build new work **only** from these components and patterns. Do not invent new styles.
Sources of truth: Figma file `AAvWmGwtgKcvfhldk6MFih` (DPP-Project) and Raka's screenshots of the live REO app.

## Ground rules (from Raka)

1. Never redesign. Copy Figma or the live app exactly. If something is missing, extend an existing component with a prop or variant. Don't make a look-alike.
2. Every piece of feedback goes into the prototype itself.
3. Always reuse the toast, modal, side drawer, table and side navigation.
4. Only open Figma links from the DPP-Project file. For any other file, ask Raka first.
5. Watch the details: text must never spill out of a tooltip, chip or box. Cards stay static on hover (no lift). Scrollbars always use the global grey style.
6. Nothing in the UI says "demo". Entered data must show up wherever the real system would show it.

## Colours and type

- Font: Inter. Icons: Hugeicons (`@hugeicons/core-free-icons`) through `<Icon icon={...} size={16|20|24} />`.
- Live REO primary action: `#259afb`, used as Button `variant="accent"`. CAM/Figma primary: `#036abe`, used as `variant="primary"`.
- Table header background `#e1f1fe`, header text `#012d50` semibold. Borders `#e2e8f0` (`border-line`). Page background is light grey; cards are white.
- Toast background Indigo/800 `#3730a3`, with a `#4f46e5` close button.

## Page layout

```tsx
<div className="flex flex-col gap-4 pb-8">
  <PageHeader title="All products"
    breadcrumb={<Breadcrumb items={[{ label: 'Passport Inventory' }, { label: 'Products' }]} />}
    actions={<Button variant="accent" size="md">Create product</Button>} />
  <div className="px-4"><Card>…table block…</Card></div>
</div>
```

- Side nav: `SideNav` is driven by `reoNav` / `camNav` in `AppShell.tsx`, so a new page is a new config entry plus a route in `App.tsx`.
- A parent item that has children only opens and closes its sub menu. The page changes only when a child is clicked.
- The active item uses `#e1f1fe` with `#012d50` text.
- Back on full-page screens (editors, passport view) is one static control (Figma 101:63822): 24px arrow-left-02 + "Back" 14px regular, both slate-500 `#64748b`, 8px gap, no hover motion. It is left-aligned with the content below it (e.g. the Field Configuration step box) and returns to the panel page the person came from (list or dashboard), never to the previous step. Use `useBack(fallback)` from `src/lib/backTo.ts`.
- Editor screens (product or template set-up) use `Navbar`, the Back button, `StepNav` on the left and the step body on the right (`features/editor/Editor.tsx`).

## Table block (always this exact pattern)

```tsx
const list = useList(rows, { search: (r) => r.name, facets: { status: (r) => r.status }, sorters: { createdAt: (r) => r.createdAt } })
<Card>
  <TableToolbar right={<ViewButton columns={…} hidden={hidden} onChange={setHidden} />}>
    <SearchInput value={list.q} onChange={list.setQ} placeholder="Search here..." />
    <FilterButton label="Status" options={[…]} values={list.filter('status')} onChange={(v) => list.setFilter('status', v)} />
  </TableToolbar>
  <div className="px-4"><DataTable columns={shown} rows={list.rows} rowKey={(r) => r.id} sort={list.sort} onSort={list.toggleSort} empty="…" /></div>
  <div className="flex items-center justify-between gap-4 p-4">
    <p className="text-sm text-ink">Showing {list.from}-{list.to} of {list.total} items</p>
    <Pagination page={list.page} total={list.pages} onChange={list.setPage} />   {/* optional <RowsPerPage /> */}
  </div>
</Card>
```

Columns follow this order and these sizes:

| Column | Rule |
|---|---|
| Sl. No. | First column, `w-[92px]`, `serial(list.from + i)` gives 01, 02… |
| Name / text | Plain text. Truncate long values with `max-w + truncate`. |
| Dates | `fmtDate()` gives "17 September 2026". The column is sortable (`sortable: true`, ↑↓ icon). |
| Status | `<StatusBadge status=… />`: Published/Latest/Mandatory are blue, Draft red, Completed green, Superseded orange, Optional grey. A warning sits next to it as an orange `Alert02Icon` inside a `<Tooltip>`. |
| Actions | Last column, `w-[110px] text-center`, header "Actions". Uses `<Menu trigger={RowMenuTrigger} items=[…] />` (the "…" button). Items have icons. Delete is `danger: true` and opens a confirm modal. Sub menus use `items`, e.g. Export > PDF / JSON. |

Empty results go in the `empty` prop. A table with no data shows `SearchEmptyIcon` and "There's no data field".

## Overlays

Modal and Drawer render in a portal on `<body>`. The dim overlay always covers the whole window, side navigation included, so focus stays on the dialog. Never render an overlay that leaves the side nav bright.


- **Modal** (`Modal`)
  - `variant="default"` has a header, a body and right-aligned buttons.
  - `variant="stacked"` is the Figma form style: full-width primary button with Cancel under it. Used by Create product, Add Sub-section and the Edit name dialogs.
  - `variant="alert"` puts a centred icon over the title. Used for warnings and delete confirmations.
- **Drawer** (`Drawer`): right-side sheet with `title`, `description`, `footer` and `width`. `icon` adds the Figma header icon, and `footerFull` gives two equal footer buttons (Cancel | Save).
- **Toast**: `useToast((s) => s.push)('…')`. Appears top right on Indigo. Wording is `"Name" has been added successfully.` or `New custom schema field 'X' saved successfully.`
- **Tooltip**: `<Tooltip text="…">trigger</Tooltip>`. White card, `#e2e8f0` border, 8px radius, 12px medium centred text, arrow pointing at the trigger. It is rendered in a portal, wraps at 240px and stays inside the window. `InfoTip` is the dark (i) variant.
- **Menu**: `Menu({ trigger, items, align, side })`. Sub menus open to the left when `align="end"`.

- **Unsaved changes** (live REO, 2026-12-21): Back in an editor opens it only when something changed since the editor opened (`useUnsavedGuard` in `features/editor/UnsavedChanges.tsx`); otherwise Back leaves at once. `Modal variant="alert" closable footerRow width={448}`: 48px #ffe8c6 circle with orange warning icon, semibold title, ✕ top-right (thin dark box on hover), normal light modal border (the black border in the live app is a bug, Raka 2026-12-21), two equal 40px buttons side by side. Discard = Button `dangerOutline` (#ea4949 border and text, #fef2f2 on hover) and restores the data; Save as draft = `accent` (pressed #0480e6) and keeps it. Reuse this for any "leave with unsaved changes" moment.

## Form controls

Focus state (live REO): the grey `#e2e8f0` border stays, with a 2px white gap and a 2px `#259afb` ring outside it (`ring-2 ring-[#259afb] ring-offset-2`). Every Input, Select (when open), SearchInput, Textarea and RichText uses this. An error swaps the ring for red.


- `Input` (label, required `*`, `help` such as "Max. 64 character", `maxLength`, `error`), `Textarea`.
- `Select`: add `searchable` + `searchPlaceholder` to get the live REO search row. Option rows are inset, rounded, with a `#f1f5f9` hover. Also `MultiSelect`.
- `RadioRow` (inline radios with a label), `RadioCard`, `RadioBoxGroup`, `Switch` / `SwitchRow`, `Checkbox`, `FileInput`.
- Buttons: `primary`, `accent`, `secondary`, `outline`, `ghost`, `danger`. Use the props; `cn` has no tailwind-merge, so never override colours with `className`. Disabled filled buttons (`primary`, `accent`) use Brand_Primary/400 `#96cefd` with white text at full opacity (Figma 100:63809), also on hover. Outline, secondary, ghost and danger fade to 50% when disabled. Example: Save stays disabled until the required fields are filled.

## Other building blocks

`Badge` (tones), `Tabs` (segmented pill), `Alert` (info / success / warning banners), `EmptyState` (`icon`, `quiet`), `IconBadge`, `Avatar`, `Breadcrumb`, `Card`, `CardHeader`, `Donut`. `blankClick(fn)` makes a card header toggle when clicked on empty space.
- `Chip` (Misc.tsx, live REO, checked pixel by pixel 2026-12-21): 22px pill, #e1f1fe fill, 1px #c8e6fe border, 12px medium #475569 (slate, not blue) text, 14px #259afb cancel-circle close button, 4px gap between chips. Use it for every removable selected value; never hand-roll a chip.

## Field Configuration patterns (REO and CAM)

- Sections list on the left (Sections n/12 with add and a ⋮ menu). Sub-section cards on the right.
- The "Custom field" card always sits first. It has no pencil and no Add field button, and its ⋮ menu is Edit / Duplicate / Delete.
- A schema card has a Schema badge, Move and a chevron, and its ⋮ menu is Remove.
- Other custom cards have a pencil, Add field, Move, a chevron, and ⋮ Edit / Duplicate / Delete.
- The chevron or a header click toggles the card, and only one card is open at a time. Move opens a searchable list of sections.
- On Next, sub-sections with no fields trigger the "Empty sub-sections warning".

## Localisation tab (Field Configuration)

Built from the live REO screenshots (`features/editor/Localisation.tsx`):
- Four `StatCard`s on top: Total labels (sections + sub-sections + fields), Total languages, Completed translations (green number) and Errors (red number, a translation over 64 characters).
- A card with `SearchInput icon` "Search field name" and an "Auto translate all" outline button (disabled, as in the live app).
- A two-column table. The header is `#f1f5f9` with "Label name" on the left. On the right are "Target language", a language `Select` and a progress bar with "n% (done/total)".
- Rows are numbered continuously: SECTION > SUB-SECTION > field, with a small uppercase grey kind label, indented 16, 32 and 40px, on a `#f8fafc` left cell. The right cell holds an `Input` with "Localisation here".
- The body scrolls inside the card. Translations are saved per owner and language in the store (`translations`).

## Metadata tab (Field Configuration)

Built from the live REO screenshots (`features/editor/Metadata.tsx`):
- A centred card (max 768px): "Configure template metadata" / "You can change template name and metadata".
- A two-column grid of searchable, clearable `Select`s with an `info` dot: Product ID, name*, description, slogan and image* field.
- A divider, then **Identification**: Product identification*. Then **GS1 fields**: GTIN* next to a read-only "Product identification(For GS1)*" that mirrors the identification, extra fields as `Chip`s (see Other building blocks), and "+ Add more field", which opens a `SearchList`. Then **Passport header**: a disabled Schema version input.
- Options are the schema's fields. A field picked in one select of a group is not offered in the others. Values are saved per owner in the store (`metadata`).

Shared pieces added for it: `Select clearable` (blue (x) before the arrow), `Select info` / `FieldLabel info` (`InfoDot`: a small filled grey (i) with a tooltip), and `SearchList` (the dropdown panel, with the picked option listed first and a blue tick). A disabled `Input` gets a `#f8fafc` background. A required asterisk sits right after the label with no space ("Product name*").

## Checklist for every new ticket

1. Find the Figma frame (DPP-Project only) or a screenshot of the live app.
2. Build it from the components above, or add a prop or variant to one of them.
3. Make the data flow through the store (`features/app/store.ts`) so it shows up everywhere it should.
4. Run `npx tsc -b && npm run build`, test in the browser, then push and update the live page.

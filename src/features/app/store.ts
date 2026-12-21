import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { newId, productSchema, templateSchema, type FieldDef, type Section, type SubSection } from './schema'

/*
 * Everything the two admin panels share, kept in the browser (no backend):
 *  CAM builds templates (with versions); REO builds products from published templates
 *  and publishes their passports. Each product / template owns its field schema.
 */
export type Panel = 'reo' | 'cam'
export type VersionStatus = 'Draft' | 'Published' | 'Superseded'
export interface TemplateVersion { n: number; status: VersionStatus; schemaVersion: number }
// ID scheme, credentials and value chain set-up: kept the same way on templates and products.
export interface OwnerConfig {
  idScheme: { mode: 'default' | 'custom'; level: string; prefix: string; structure: string; standard: string }
  vc: { enabled: boolean; attached: string[]; schemas: string[] }
  lifecycle: { upstream: Phase[]; downstream: Phase[] }
  values: Record<string, string> // Add Data entries by field id
}
export const defaultConfig = (): OwnerConfig => ({
  idScheme: { mode: 'default', level: 'Item', prefix: 'a', structure: '01/{GTIN}/21/{SERIAL}', standard: 'ISO/IEC 15459-4 + GS1 AI (ISO/IEC 15418) + ISO/IEC 18975 structured path' },
  vc: { enabled: true, attached: [], schemas: [] },
  lifecycle: { upstream: [], downstream: [] },
  values: {},
})
export interface Template extends OwnerConfig {
  id: string; name: string; industry: string; variant: string; createdAt: string
  versions: TemplateVersion[] // newest first
  tenant: string | null
}
export interface Product extends OwnerConfig {
  id: string; name: string; category: string; templateId: string | null; createdAt: string
  status: 'Completed' | 'Draft'
  granularity?: Granularity
}
// Template / product metadata (Field Configuration > Metadata). Each value is a field id from the schema.
export interface Metadata { idField: string; nameField: string; descriptionField: string; sloganField: string; imageField: string; identification: string; gtin: string; gs1Extra: string[] }
export type Granularity = 'Item' | 'Batch' | 'Model'
// Product group variants offered in REO "Create product" (live REO list).
export const productVariants = ['Furniture', 'Living Room', 'test007', 'HF', 'Global Variant', 'ABC', 'CBS Furniture', 'New Sofa', 'QA-CLAUDE-1210-1856 Var', 'QA-CLAUDE-1211-LAY Var']
export interface Phase { id: string; name: string; stages: { id: string; name: string; aspects: string[] }[] }
export interface Passport { id: string; productId: string; productName: string; status: 'Published' | 'Draft'; warning?: boolean }

const ulid = () => '01M' + Array.from({ length: 23 }, () => '0123456789ABCDEFGHJKMNPQRSTVWXYZ'[Math.floor(Math.random() * 32)]).join('')
const day = (d: string) => new Date(d).toISOString()

function seedProducts(): Product[] {
  const base = (id: string, name: string, createdAt: string, status: Product['status']): Product => ({
    id, name, category: 'Furniture', templateId: 'tpl-1', createdAt: day(createdAt), status, ...defaultConfig(),
  })
  const names = ['1795772880233', '1795772450005', '1795772223771', '1795771775842', '1795771639072', '1795771552034', '1795770550494', '1795770404714', '1795769993561']
  const list = names.map((s, i) => base(`prd-${i + 1}`, `E2E Product ${s}`, '2026-11-27', i === 0 ? 'Completed' : 'Draft'))
  list.push(base('prd-10', 'E2E Product-6084307', '2026-09-17', 'Draft'))
  for (let i = 11; i <= 40; i++) list.push(base(`prd-${i}`, `E2E Product-${6084307 - i * 1171}`, '2026-09-1' + (i % 9), i % 3 === 0 ? 'Completed' : 'Draft'))
  return list
}

function seedTemplates(): Template[] {
  const t = (id: string, name: string, industry: string, variant: string, createdAt: string, versions: TemplateVersion[]): Template => ({ id, name, industry, variant, createdAt: day(createdAt), versions, tenant: null, ...defaultConfig() })
  const pub = (n: number): TemplateVersion[] => Array.from({ length: n }, (_, i) => ({ n: n - i, status: i === 0 ? 'Published' : 'Superseded', schemaVersion: 4 }))
  return [
    t('tpl-1', 'Battery 101', 'Battery', 'EV battery', '2024-10-25', [{ n: 5, status: 'Draft', schemaVersion: 4 }, ...pub(4)]),
    t('tpl-2', '250102/1/chair', 'Furniture', 'EV-2400 (LFP, 72 kWh)', '2024-10-25', [{ n: 5, status: 'Draft', schemaVersion: 4 }, ...pub(4)]),
    t('tpl-3', 'T-shirt', 'Textile', 'EV-1800 (NMC, 54 kWh)', '2024-10-25', []),
    t('tpl-4', 'Bugatti', 'Automobile', 'IB-50 (LFP, 50 kWh)', '2024-11-17', [{ n: 3, status: 'Draft', schemaVersion: 4 }, { n: 2, status: 'Superseded', schemaVersion: 4 }, { n: 1, status: 'Superseded', schemaVersion: 4 }]),
    t('tpl-5', 'EV Battery', 'Battery', 'EV-1800 (NMC, 54 kWh)', '2024-11-17', [{ n: 1, status: 'Draft', schemaVersion: 4 }]),
    t('tpl-6', 'Sofa', 'Furniture', 'IB-50 (LFP, 50 kWh)', '2024-11-17', pub(2)),
    t('tpl-7', 'CFC', 'Plastic', 'EV-1800 (NMC, 54 kWh)', '2024-11-17', [{ n: 5, status: 'Draft', schemaVersion: 4 }, ...pub(4)]),
    t('tpl-8', 'Mobile', 'EEE', 'IB-50 (LFP, 50 kWh)', '2024-11-17', [{ n: 6, status: 'Draft', schemaVersion: 4 }, ...pub(5)]),
    t('tpl-9', 'Scooter', 'Automotive', 'EV-1800 (NMC, 54 kWh)', '2024-11-17', pub(5)),
    t('tpl-10', 'Table', 'Furniture', 'IB-50 (LFP, 50 kWh)', '2024-11-17', []),
    t('tpl-11', 'Stationary', 'Battery', 'EV-1800 (NMC, 54 kWh)', '2024-11-17', [{ n: 3, status: 'Draft', schemaVersion: 4 }, { n: 2, status: 'Superseded', schemaVersion: 4 }, { n: 1, status: 'Superseded', schemaVersion: 4 }]),
  ]
}

function seedPassports(products: Product[]): Passport[] {
  const fixed: Passport[] = [
    { id: '01M1KNCKT932VV4EGG8C3A2YS4', productId: 'prd-1', productName: '54trgrtyeryey', status: 'Published' },
    { id: '01M8V9H14F8WS6T6WANJRSHZFD', productId: 'prd-2', productName: 'Product for Batpass', status: 'Published', warning: true },
    { id: '01M8V01XQ68RKFTGSYBTCSYYR9', productId: 'prd-3', productName: 'E2E Product500', status: 'Published', warning: true },
  ]
  const more = products.slice(10, 26).map((p, i): Passport => ({ id: ulid(), productId: p.id, productName: p.name, status: i < 11 ? 'Published' : 'Draft' }))
  return [...fixed, ...more]
}

/* Template status as shown in the list: a template with any published version reads "Published". */
export const latestPublished = (t: Template) => t.versions.find((v) => v.status === 'Published') ?? null
export const draftVersion = (t: Template) => t.versions.find((v) => v.status === 'Draft') ?? null
// Templates made before versioning (no versions) are live, so they read as Published.
export const templateStatus = (t: Template): 'Published' | 'Draft' => (!t.versions.length || latestPublished(t) ? 'Published' : 'Draft')

interface AppState {
  panel: Panel
  templates: Template[]
  products: Product[]
  passports: Passport[]
  schemas: Record<string, Section[]> // by template id or product id
  translations: Record<string, Record<string, Record<string, string>>> // owner > language > section/sub/field id > text
  setTranslation: (owner: string, lang: string, key: string, text: string) => void
  metadata: Record<string, Partial<Metadata>> // by template or product id; values are field ids
  setMetadata: (owner: string, patch: Partial<Metadata>) => void
  setPanel: (p: Panel) => void

  createTemplate: (t: { name: string; industry: string; variant: string }) => string
  updateTemplate: (id: string, patch: Partial<Template>) => void
  duplicateTemplate: (id: string) => void
  deleteTemplate: (id: string) => void
  startDraft: (id: string) => void
  publishDraft: (id: string) => void
  bumpSchema: (id: string) => void

  createProduct: (p: { name: string; variant: string; granularity: Granularity }) => string
  updateProduct: (id: string, patch: Partial<Product>) => void
  setValue: (id: string, fieldId: string, value: string) => void
  deleteProduct: (id: string) => void
  publishProduct: (id: string) => void

  setConfig: (owner: string, patch: Partial<OwnerConfig>) => void
  schema: (owner: string) => Section[]
  setSchema: (owner: string, s: Section[]) => void
  addSection: (owner: string, title: string) => void
  addSub: (owner: string, sectionId: string, title: string) => void
  saveField: (owner: string, subId: string, field: FieldDef) => void
  deleteField: (owner: string, subId: string, fieldId: string) => void
  moveSub: (owner: string, sectionId: string, subId: string, dir: -1 | 1) => void
  moveSubTo: (owner: string, subId: string, toSectionId: string) => void
  duplicateSub: (owner: string, subId: string) => string | undefined
  saveCustomField: (owner: string, sectionId: string, field: FieldDef) => string
  reset: () => void
}

// Untouched owners read a cached default schema; the first edit stores it.
const defaults = new Map<string, Section[]>()
export function defaultSchema(owner: string) {
  if (!defaults.has(owner)) defaults.set(owner, owner.startsWith('tpl') ? templateSchema() : productSchema())
  return defaults.get(owner)!
}
export const useSchema = (owner: string) => useApp((s) => s.schemas[owner] ?? defaultSchema(owner))

const mapSubs = (s: Section[], fn: (sub: SubSection) => SubSection) => s.map((sec) => ({ ...sec, subs: sec.subs.map(fn) }))

const initial = () => {
  const products = seedProducts()
  return { panel: 'reo' as Panel, templates: seedTemplates(), products, passports: seedPassports(products), schemas: {} as Record<string, Section[]>, translations: {} as AppState['translations'], metadata: {} as AppState['metadata'] }
}

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      ...initial(),
      setPanel: (panel) => set({ panel }),

      createTemplate: ({ name, industry, variant }) => {
        const id = newId('tpl')
        set((s) => ({ templates: [{ id, name, industry, variant, createdAt: new Date().toISOString(), versions: [{ n: 1, status: 'Draft', schemaVersion: 5 }], tenant: null, ...defaultConfig() }, ...s.templates] }))
        return id
      },
      updateTemplate: (id, patch) => set((s) => ({ templates: s.templates.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
      duplicateTemplate: (id) => {
        const src = get().templates.find((t) => t.id === id)
        if (!src) return
        const copy: Template = { ...src, id: newId('tpl'), name: `${src.name} (copy)`, createdAt: new Date().toISOString(), versions: [{ n: 1, status: 'Draft', schemaVersion: 5 }] }
        set((s) => ({ templates: [copy, ...s.templates], schemas: { ...s.schemas, [copy.id]: structuredClone(get().schema(id)) } }))
      },
      deleteTemplate: (id) => set((s) => ({ templates: s.templates.filter((t) => t.id !== id) })),
      startDraft: (id) => set((s) => ({
        templates: s.templates.map((t) => {
          if (t.id !== id || draftVersion(t)) return t
          const versions: TemplateVersion[] = t.versions.length ? t.versions : [{ n: 1, status: 'Published', schemaVersion: 4 }]
          return { ...t, versions: [{ n: versions[0].n + 1, status: 'Draft', schemaVersion: versions[0].schemaVersion }, ...versions] }
        }),
      })),
      publishDraft: (id) => set((s) => ({
        templates: s.templates.map((t) => t.id !== id ? t : {
          ...t, versions: t.versions.map((v) => v.status === 'Draft' ? { ...v, status: 'Published' } : v.status === 'Published' ? { ...v, status: 'Superseded' } : v),
        }),
      })),
      bumpSchema: (id) => set((s) => ({ templates: s.templates.map((t) => t.id !== id ? t : { ...t, versions: t.versions.map((v) => v.status === 'Draft' ? { ...v, schemaVersion: 5 } : v) }) })),

      // The product takes its set-up from the latest published CAM template of that variant (or the first published one).
      createProduct: ({ name, variant, granularity }) => {
        const id = newId('prd')
        const published = get().templates.filter((t) => templateStatus(t) === 'Published')
        const tpl = published.find((t) => t.variant === variant) ?? published[0]
        const product: Product = {
          id, name, category: variant, granularity, templateId: tpl?.id ?? null, createdAt: new Date().toISOString(), status: 'Draft',
          ...defaultConfig(), ...(tpl ? { idScheme: tpl.idScheme, vc: tpl.vc, lifecycle: tpl.lifecycle } : {}),
        }
        set((s) => ({ products: [product, ...s.products] }))
        return id
      },
      updateProduct: (id, patch) => set((s) => ({
        products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        passports: patch.name ? s.passports.map((x) => (x.productId === id ? { ...x, productName: patch.name! } : x)) : s.passports,
      })),
      setValue: (id, fieldId, value) => set((s) => id.startsWith('tpl')
        ? { templates: s.templates.map((t) => (t.id === id ? { ...t, values: { ...t.values, [fieldId]: value } } : t)) }
        : { products: s.products.map((p) => (p.id === id ? { ...p, values: { ...p.values, [fieldId]: value } } : p)) }),
      deleteProduct: (id) => set((s) => ({ products: s.products.filter((p) => p.id !== id), passports: s.passports.filter((x) => x.productId !== id) })),
      publishProduct: (id) => set((s) => {
        const p = s.products.find((x) => x.id === id)
        if (!p) return s
        const has = s.passports.some((x) => x.productId === id)
        return {
          products: s.products.map((x) => (x.id === id ? { ...x, status: 'Completed' } : x)),
          passports: has
            ? s.passports.map((x) => (x.productId === id ? { ...x, status: 'Published', productName: p.name } : x))
            : [{ id: ulid(), productId: id, productName: p.name, status: 'Published' }, ...s.passports],
        }
      }),

      setConfig: (owner, patch) => owner.startsWith('tpl') ? get().updateTemplate(owner, patch) : get().updateProduct(owner, patch),
      schema: (owner) => get().schemas[owner] ?? defaultSchema(owner),
      setSchema: (owner, sch) => set((s) => ({ schemas: { ...s.schemas, [owner]: pinCustom(sch) } })),
      addSection: (owner, title) => get().setSchema(owner, [...get().schema(owner), { id: newId('sec'), title, icon: 'grid', subs: [{ id: newId('sub'), title, fields: [] }] }]),
      addSub: (owner, sectionId, title) => get().setSchema(owner, get().schema(owner).map((sec) => sec.id === sectionId ? { ...sec, subs: [...sec.subs, { id: newId('sub'), title, fields: [] }] } : sec)),
      saveField: (owner, subId, field) => get().setSchema(owner, mapSubs(get().schema(owner), (sub) => sub.id !== subId ? sub : {
        ...sub, fields: sub.fields.some((x) => x.id === field.id) ? sub.fields.map((x) => (x.id === field.id ? field : x)) : [...sub.fields, field],
      })),
      deleteField: (owner, subId, fieldId) => get().setSchema(owner, mapSubs(get().schema(owner), (sub) => sub.id !== subId ? sub : { ...sub, fields: sub.fields.filter((x) => x.id !== fieldId) })),
      moveSub: (owner, sectionId, subId, dir) => get().setSchema(owner, get().schema(owner).map((sec) => {
        if (sec.id !== sectionId) return sec
        const i = sec.subs.findIndex((x) => x.id === subId)
        const j = i + dir
        if (i < 0 || j < 0 || j >= sec.subs.length) return sec
        const subs = [...sec.subs];
        [subs[i], subs[j]] = [subs[j], subs[i]]
        return { ...sec, subs }
      })),
      // Move a sub-section (and its fields) to the end of another section.
      moveSubTo: (owner, subId, toSectionId) => {
        const sch = get().schema(owner)
        const sub = sch.flatMap((x) => x.subs).find((x) => x.id === subId)
        if (!sub) return
        get().setSchema(owner, sch.map((sec) => {
          const subs = sec.subs.filter((x) => x.id !== subId)
          return { ...sec, subs: sec.id === toSectionId ? [...subs, sub] : subs }
        }))
      },
      duplicateSub: (owner, subId) => {
        const id = newId('sub')
        let found = false
        get().setSchema(owner, get().schema(owner).map((sec) => {
          const i = sec.subs.findIndex((x) => x.id === subId)
          if (i < 0) return sec
          found = true
          const src = sec.subs[i]
          const names = new Set(sec.subs.map((x) => x.title))
          let title = `${src.title} copy`
          for (let k = 2; names.has(title); k++) title = `${src.title} copy ${k}`
          const copy: SubSection = { ...src, id, title, kind: undefined, fields: src.fields.map((f) => ({ ...f, id: newId('fld'), bind: undefined })) }
          return { ...sec, subs: [...sec.subs.slice(0, i + 1), copy, ...sec.subs.slice(i + 1)] }
        }))
        return found ? id : undefined
      },
      // "Add custom field" with no sub-section picked: goes into the section's "Custom field" sub-section, made on first use.
      saveCustomField: (owner, sectionId, field) => {
        const sec = get().schema(owner).find((x) => x.id === sectionId)
        let sub = sec?.subs.find((x) => x.kind === 'custom')
        if (!sub) {
          sub = { id: newId('sub'), title: 'Custom field', kind: 'custom', fields: [] }
          const made = sub
          get().setSchema(owner, get().schema(owner).map((x) => (x.id === sectionId ? { ...x, subs: [made, ...x.subs] } : x)))
        }
        get().saveField(owner, sub.id, field)
        return sub.id
      },
      setTranslation: (owner, lang, key, text) => set((s) => {
        const o = s.translations[owner] ?? {}
        return { translations: { ...s.translations, [owner]: { ...o, [lang]: { ...(o[lang] ?? {}), [key]: text } } } }
      }),
      setMetadata: (owner, patch) => set((s) => ({ metadata: { ...s.metadata, [owner]: { ...s.metadata[owner], ...patch } } })),
      reset: () => set(initial()),
    }),
    { name: 'dpp-app-v2' },
  ),
)

// Keep each section's "Custom field" card first; if a move brings a second one in, merge their fields.
function pinCustom(sch: Section[]): Section[] {
  return sch.map((sec) => {
    const pinned = sec.subs.filter((x) => x.kind === 'custom')
    if (!pinned.length || (pinned.length === 1 && sec.subs[0] === pinned[0])) return sec
    const merged: SubSection = { ...pinned[0], fields: pinned.flatMap((x) => x.fields) }
    return { ...sec, subs: [merged, ...sec.subs.filter((x) => x.kind !== 'custom')] }
  })
}

export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

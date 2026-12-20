import type { IdentificationKey } from '../passport/options'

/*
 * Field configuration model shared by CAM templates and REO products.
 * A schema is a list of sections; each section has sub-sections ("cards") that hold fields.
 */
export type FieldType = 'Input' | 'Date' | 'Upload' | 'Dropdown' | 'Text area'
export type DataType = 'String' | 'Number' | 'Integer' | 'Date' | 'Image' | 'Boolean'

export interface FieldDef {
  id: string
  label: string
  fieldType: FieldType
  options: string[]
  dataType: DataType
  mandatory: boolean
  unit: string
  bind?: IdentificationKey | 'images' // where the value shows on the public passport
  sample?: string // value already entered on the seeded products
  access?: AccessLevel // who can read the value on the passport (default Authority only)
}
export const accessLevels = ['Authority only', 'Legitimate interest model', 'Legitimate interest unit', 'Public'] as const
export type AccessLevel = (typeof accessLevels)[number]
// A sub-section with a schema badge comes from a bound schema; one without is a custom sub-section.
// kind 'custom' = the section's "Custom field" card that "Add custom field" fills; it always sits at the top.
export interface SubSection { id: string; title: string; schema?: string; version?: string; kind?: 'custom'; fields: FieldDef[] }
export interface Section { id: string; title: string; icon: SectionIcon; subs: SubSection[] }
export type SectionIcon = 'grid' | 'leaf' | 'gear' | 'info' | 'layers' | 'route' | 'loop' | 'badge' | 'gauge'

let n = 0
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(n++).toString(36)}`
export const newId = uid

const f = (label: string, fieldType: FieldType, dataType: DataType, extra: Partial<FieldDef> = {}): FieldDef => ({
  id: uid('fld'), label, fieldType, dataType, options: [], mandatory: false, unit: '', ...extra,
})

// Sections a product inherits (REO screenshots).
export function productSchema(): Section[] {
  return [
    {
      id: uid('sec'), title: 'General Product and Manufacturer Info', icon: 'grid', subs: [
        {
          id: uid('sub'), title: 'General Product and Manufacturer Info', schema: 'Schema', version: 'v1.0.0', fields: [
            f('GTIN', 'Input', 'String', { sample: '01234567890123' }),
            f('Product Serial Number', 'Input', 'String', { sample: 'SN-72505236' }),
            f('Product Batch Number', 'Input', 'String', { sample: 'PRO5738' }),
            f('Manufacturer Identification', 'Input', 'String', { sample: 'Auto Manufacturer Id 231' }),
            f('Manufacturing Place', 'Input', 'String', { bind: 'manufacturingLocation', sample: 'Auto Manufacturing P 180' }),
            f('Manufacturing Date', 'Date', 'Date', { sample: '2026-11-11' }),
            f('Warranty Details', 'Input', 'Number', { sample: '712' }),
            f('Expected Lifetime', 'Input', 'Number', { sample: '897' }),
            f('Product Image', 'Upload', 'Image', { options: ['jpeg', 'png', 'webp'], bind: 'images' }),
          ],
        },
        {
          id: uid('sub'), title: 'Product Information', fields: [
            f('Product Name', 'Input', 'String', { bind: 'productName' }),
            f('Product category', 'Input', 'String', { bind: 'category', sample: 'Auto Product categor 683' }),
            f('Product code', 'Input', 'String', { bind: 'productCode', sample: 'Auto Product code 840' }),
            f('Intended use', 'Input', 'String', { bind: 'intendedUse', sample: 'Auto Intended use 696' }),
            f('Manufacturer', 'Input', 'String', { bind: 'economicOperators', sample: 'Auto Manufacturer 477' }),
          ],
        },
      ],
    },
    { id: uid('sec'), title: 'Value Chain Traceability', icon: 'grid', subs: [{ id: uid('sub'), title: 'Value Chain Traceability', schema: 'Schema', version: 'v1.0.0', fields: [f('Supplier name', 'Input', 'String'), f('Country of origin', 'Input', 'String'), f('Commodity code', 'Input', 'String', { bind: 'commodityCode' })] }] },
    { id: uid('sec'), title: 'Environmental and Social Impact', icon: 'grid', subs: [{ id: uid('sub'), title: 'Environmental and Social Impact', schema: 'Schema', version: 'v1.0.0', fields: [f('Social audit', 'Input', 'String'), f('Labour certification', 'Input', 'String')] }] },
    { id: uid('sec'), title: 'Performance Parameters', icon: 'grid', subs: [{ id: uid('sub'), title: 'Performance Parameters', schema: 'Schema', version: 'v1.0.0', fields: [f('Rated capacity', 'Input', 'Number', { unit: 'kWh' }), f('Version', 'Input', 'String', { bind: 'version' })] }] },
    { id: uid('sec'), title: 'Environmental impact', icon: 'leaf', subs: [{ id: uid('sub'), title: 'Environmental impact', schema: 'Schema', version: 'v1.0.0', fields: [f('Raw Material', 'Input', 'String'), f('Carbon Footprint', 'Input', 'Number', { unit: 'kg CO2e' })] }] },
    { id: uid('sec'), title: 'Materials, recycled content & recyclability', icon: 'gear', subs: [{ id: uid('sub'), title: 'Materials, recycled content & recyclability', schema: 'Schema', version: 'v1.0.0', fields: [f('Recycled content', 'Input', 'Number', { unit: '%' }), f('Recyclable', 'Dropdown', 'Boolean', { options: ['Yes', 'No'] })] }] },
  ]
}

// Sections of a CAM template (Figma version flow, Battery 101).
export function templateSchema(): Section[] {
  const id = (t: string): SubSection => ({
    id: uid('sub'), title: t, fields: [],
  })
  return [
    {
      id: uid('sec'), title: 'General Product and Manufacturer Info', icon: 'info', subs: [
        {
          id: uid('sub'), title: 'Product Identification', schema: 'Schema', version: 'v1.0.0', fields: [
            f('GTIN', 'Input', 'Integer', { mandatory: true, unit: 'N' }),
            f('Product serial number', 'Input', 'Integer', { mandatory: true, unit: 'N' }),
            f('Product batch number', 'Input', 'Integer', { mandatory: true, unit: 'N' }),
            f('Manufacture date', 'Date', 'Date', { mandatory: true, unit: 'N' }),
            f('Expiry date', 'Date', 'Date', { mandatory: true, unit: 'N' }),
          ],
        },
        { ...id('Manufacture Identification'), fields: [f('Manufacturer name', 'Input', 'String', { mandatory: true }), f('Manufacturer address', 'Input', 'String')] },
        { ...id('User group Identification'), fields: [f('User group', 'Dropdown', 'String', { options: ['Consumer', 'Recycler', 'Authority'] })] },
      ],
    },
    { id: uid('sec'), title: 'Materials and Composition', icon: 'layers', subs: [{ ...id('Materials and Composition'), schema: 'Schema', version: 'v1.0.0', fields: [f('Cathode material', 'Input', 'String'), f('Anode material', 'Input', 'String')] }] },
    { id: uid('sec'), title: 'Value Chain Traceability', icon: 'route', subs: [{ ...id('Value Chain Traceability'), fields: [f('Supplier name', 'Input', 'String')] }] },
    { id: uid('sec'), title: 'Environmental and Social Impact', icon: 'leaf', subs: [{ ...id('Environmental and Social Impact'), fields: [f('Carbon footprint', 'Input', 'Number', { unit: 'kg CO2e' })] }] },
    { id: uid('sec'), title: 'Circularity and EOL Information', icon: 'loop', subs: [{ ...id('Circularity and EOL Information'), fields: [f('Recycled content', 'Input', 'Number', { unit: '%' })] }] },
    { id: uid('sec'), title: 'Compliance, Labels and Certifications', icon: 'badge', subs: [{ ...id('Compliance, Labels and Certifications'), fields: [f('CE marking', 'Dropdown', 'Boolean', { options: ['Yes', 'No'] })] }] },
    { id: uid('sec'), title: 'Performance and durability', icon: 'gauge', subs: [{ ...id('Performance and durability'), fields: [f('Rated capacity', 'Input', 'Number', { unit: 'kWh' })] }] },
  ]
}

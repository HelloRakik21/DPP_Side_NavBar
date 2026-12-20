import type { FieldDef, Section } from '../app/schema'

// Seeded products (prd-1 … prd-40) come with data already entered; new products start empty.
export const isSeeded = (owner: string) => /^prd-\d+$/.test(owner)
export const fieldValue = (owner: string, values: Record<string, string>, f: FieldDef) => values[f.id] ?? (isSeeded(owner) ? f.sample ?? '' : '')
export const allFields = (sections: Section[]) => sections.flatMap((s) => s.subs.flatMap((sub) => sub.fields))

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { companyLogo, productImage } from '../../assets/defaults'
import type { IdentificationKey } from './options'

/*
 * Passport template state. Everything typed in the editor is kept here (and in the
 * browser's storage), and the public passport preview reads from the same place.
 */
export type StepId = 'fields' | 'id' | 'credentials' | 'lifecycle' | 'data' | 'layout'

export interface ProductImage { id: string; src: string; name: string }
export interface CustomSection { enabled: boolean; title: string; html: string }

export interface PassportState {
  step: StepId
  template: { name: string; category: string }
  product: Record<IdentificationKey, string> & { tagline: string; displayName: string }
  layout: {
    variant: 'layout1' | 'layout2'
    logo: string | null
    logoName: string
    logoAlign: 'left' | 'centre'
    autoScroll: boolean
    images: ProductImage[]
    sections: [CustomSection, CustomSection]
    overviewFields: string[]
    showAwards: boolean
    showLocations: boolean
    envFields: string[]
    highlights: string[]
    font: string
    theme: string
    disclaimer: string
  }
  setStep: (s: StepId) => void
  setTemplate: (t: Partial<PassportState['template']>) => void
  setProduct: (p: Partial<PassportState['product']>) => void
  setLayout: (l: Partial<PassportState['layout']>) => void
  setSection: (i: 0 | 1, s: Partial<CustomSection>) => void
  reset: () => void
}

const initial = {
  step: 'layout' as StepId,
  template: { name: 'Battery 101', category: 'Battery - LFP cell pack' },
  product: {
    displayName: 'Product name',
    tagline: 'Flo is a dynamic monitor arm, reimagined for new ways of working.',
    productName: '', category: '', intendedUse: '', version: '', manufacturingLocation: '',
    productCode: '', commodityCode: '', passportId: '', serviceProvider: '', economicOperators: '',
  },
  layout: {
    variant: 'layout1' as const,
    logo: companyLogo as string | null,
    logoName: 'logo_file.png',
    logoAlign: 'left' as const,
    autoScroll: false,
    images: [
      { id: 'img-1', src: productImage, name: 'flo-arm-1.png' },
      { id: 'img-2', src: productImage, name: 'flo-arm-2.png' },
    ],
    sections: [
      {
        enabled: true,
        title: 'Economic Operator',
        html: '<p>We are international designers, manufacturers and distributors of award-winning ergonomic products. We strive for new ways to enhance user experience through the seamless connection of people and technology. Visit the Colebrook Bosson Saunders website here (link).</p><p>35 Union Street, SE1 1SD London, United Kingdom</p>',
      },
      {
        enabled: true,
        title: 'About this Flo Monitor Arm:',
        html: '<p>A digital product passport is a permanent record of a product, held with the product for its whole life.</p>',
      },
    ] as [CustomSection, CustomSection],
    overviewFields: [] as string[],
    showAwards: false,
    showLocations: false,
    envFields: ['warranty', 'carbonReduction', 'recyclable', 'redList'],
    highlights: [] as string[],
    font: 'Brandon Text',
    theme: 'default',
    disclaimer:
      'Disclaimer: This Digital Product Passport (DPP) is a demonstrator and contains sample data provided for illustrative purposes only. DigiProd Pass and its partners make no representations or warranties, express or implied, regarding the accuracy, completeness, legality, or reliability of this sample data. Information is subject to change without notice and should not be used for compliance or purchasing decisions.',
  },
}

export const usePassport = create<PassportState>()(
  persist(
    (set) => ({
      ...initial,
      setStep: (step) => set({ step }),
      setTemplate: (t) => set((s) => ({ template: { ...s.template, ...t } })),
      setProduct: (p) => set((s) => ({ product: { ...s.product, ...p } })),
      setLayout: (l) => set((s) => ({ layout: { ...s.layout, ...l } })),
      setSection: (i, sec) => set((s) => {
        const sections = [...s.layout.sections] as [CustomSection, CustomSection]
        sections[i] = { ...sections[i], ...sec }
        return { layout: { ...s.layout, sections } }
      }),
      reset: () => set(initial),
    }),
    { name: 'dpp-passport-v1' },
  ),
)

// Field catalogues offered in the Layout & Preview dropdowns.
export const identificationFields = [
  { key: 'productName', label: 'Product Name' },
  { key: 'category', label: 'Product Category' },
  { key: 'intendedUse', label: 'Intended Use' },
  { key: 'version', label: 'Product Version' },
  { key: 'manufacturingLocation', label: 'Manufacturing Location' },
  { key: 'productCode', label: 'Product Code' },
  { key: 'commodityCode', label: 'Commodity Code' },
  { key: 'passportId', label: 'Passport Id' },
  { key: 'serviceProvider', label: 'DPP Service Provider' },
  { key: 'economicOperators', label: 'Economic Operators' },
] as const

export type IdentificationKey = (typeof identificationFields)[number]['key']

export const environmentalFields = [
  { value: 'warranty', label: '12-Year Warranty', title: '12-Year Warranty', text: 'Designed and tested for durability and longevity.', icon: 'security' },
  { value: 'carbonReduction', label: 'Carbon reduction', title: '−33.16%', text: 'Carbon reduction from previous product design', icon: 'cloudDown' },
  { value: 'recyclable', label: 'Recyclable materials', title: '100%', text: 'Recyclable Materials', icon: 'recycle3' },
  { value: 'redList', label: 'Red List Free', title: 'Red List Free', text: 'Declare', icon: 'telescope' },
  { value: 'recycledContent', label: 'Total recycled content', title: '54.60%', text: 'Total Recycled Content', icon: 'recycle2' },
  { value: 'carbonFootprint', label: 'Product carbon footprint', title: '8.10 kg CO₂e per unit of product', text: 'Product Carbon Footprint', icon: 'cloud' },
] as const

export const highlightFields = [
  { value: 'rawMaterial', label: 'Raw material', tag: 'Bar chart' },
  { value: 'carbonFootprint', label: 'Carbon footprint', tag: 'Pie chart' },
  { value: 'waterUsage', label: 'Water usage', tag: 'Graph' },
  { value: 'energyMix', label: 'Energy mix', tag: 'Chart' },
]

export const fonts = [
  { value: 'Brandon Text', label: 'Brandon Text' },
  { value: 'Brandon Grotesque', label: 'Brandon Grotesque' },
  { value: 'Inter', label: 'Inter' },
  { value: 'Roboto', label: 'Roboto' },
  { value: 'Open Sans', label: 'Open Sans' },
  { value: 'Lato', label: 'Lato' },
]

// Theme swatches exactly as in Figma: [primary, secondary, dark, slate-700].
export const themes = [
  { value: 'default', label: 'Default', colors: ['#249afb', '#6366f1', '#020618', '#334155'] },
  { value: 'red', label: 'Red', colors: ['#d72b2b', '#430c0c', '#020618', '#334155'] },
  { value: 'orange', label: 'Orange', colors: ['#dd4702', '#b72c06', '#020618', '#334155'] },
  { value: 'yellow', label: 'Yellow', colors: ['#eab308', '#ca8a04', '#020618', '#334155'] },
  { value: 'green', label: 'Green', colors: ['#1daf10', '#4ce437', '#020618', '#334155'] },
  { value: 'teal', label: 'Teal', colors: ['#14b8a6', '#134e4a', '#020618', '#334155'] },
  { value: 'purple', label: 'Purple', colors: ['#a855f7', '#7e22ce', '#020618', '#334155'] },
  { value: 'pink', label: 'Pink', colors: ['#db2777', '#9d174d', '#020618', '#334155'] },
  { value: 'rose', label: 'Rose', colors: ['#e11d48', '#be123c', '#020618', '#334155'] },
]

export const manufacturerLocations = [
  { name: 'Head office and main plant', address: '100 London, United Kingdom' },
  { name: 'Assembly plant, Shenzhen', address: 'Nanshan District, Shenzhen, China' },
  { name: 'Distribution centre, Rotterdam', address: 'Waalhaven, 3089 Rotterdam, Netherlands' },
]

export const awards = ['red dot winner 2025', 'GOOD DESIGN AWARD 2025', 'Sustainability Award 2024', 'Design Award 2025']

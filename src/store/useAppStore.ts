import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/*
 * Local data layer. Everything entered in the UI is saved in the browser
 * (localStorage) so it shows up on every screen that reads it, with no backend.
 * Add a new collection per module of the real system.
 */
export type Status = 'active' | 'pending' | 'archived'

export interface Item {
  id: string
  name: string
  category: string
  status: Status
  createdAt: string
}

interface AppState {
  items: Item[]
  addItem: (data: Omit<Item, 'id' | 'createdAt'>) => void
  updateItem: (id: string, data: Partial<Item>) => void
  removeItem: (id: string) => void
  reset: () => void
}

const seed: Item[] = [
  { id: '1', name: 'Cotton T-shirt', category: 'Apparel', status: 'active', createdAt: '2026-12-01T09:00:00Z' },
  { id: '2', name: 'Denim Jacket', category: 'Apparel', status: 'pending', createdAt: '2026-12-05T11:30:00Z' },
  { id: '3', name: 'Leather Belt', category: 'Accessories', status: 'active', createdAt: '2026-12-10T14:15:00Z' },
]

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      items: seed,
      addItem: (data) =>
        set((s) => ({ items: [{ ...data, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...s.items] })),
      updateItem: (id, data) => set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, ...data } : i)) })),
      removeItem: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      reset: () => set({ items: seed }),
    }),
    { name: 'dpp-prototype' },
  ),
)

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SEED_VERSION } from '@/data/seed';

export interface CollectionState<T extends { id: string }> {
  items: T[];
  add: (item: T) => void;
  update: (id: string, patch: Partial<T>) => void;
  remove: (id: string) => void;
  /** Buang perubahan lokal, kembali ke data contoh. */
  reset: () => void;
}

/**
 * Satu store per koleksi, semuanya persist ke localStorage supaya CRUD
 * bertahan setelah refresh. Naikkan `SEED_VERSION` untuk memaksa isi ulang.
 */
export function createCollectionStore<T extends { id: string }>(name: string, seed: T[]) {
  return create<CollectionState<T>>()(
    persist(
      (set) => ({
        items: seed,
        add: (item) => set((state) => ({ items: [item, ...state.items] })),
        update: (id, patch) =>
          set((state) => ({
            items: state.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
          })),
        remove: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
        reset: () => set({ items: seed }),
      }),
      {
        name: `ttrc:${name}`,
        version: SEED_VERSION,
        partialize: (state) => ({ items: state.items }),
        // Data contoh tidak perlu dimigrasi — versi baru berarti buang dan isi ulang.
        // Tanpa fungsi ini zustand melempar error ke console setiap kenaikan versi.
        migrate: () => ({ items: seed }),
      },
    ),
  );
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface PrefsState {
  notifications: boolean;
  setNotifications: (enabled: boolean) => void;
}

/** Preferensi tampilan. Terpisah dari koleksi data supaya `resetAll` tidak menghapusnya. */
export const usePrefsStore = create<PrefsState>()(
  persist(
    (set) => ({
      notifications: true,
      setNotifications: (notifications) => set({ notifications }),
    }),
    { name: 'ttrc:prefs' },
  ),
);

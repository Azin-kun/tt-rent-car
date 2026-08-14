import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AuthUser {
  name: string;
  email: string;
  role: string;
}

/**
 * Login mock — tidak ada backend, tidak ada hashing, tidak ada token.
 * Kredensial sengaja ditampilkan di layar login. Diganti auth asli pasca-MVP.
 */
export const DEMO_CREDENTIALS = {
  email: 'admin@ttrentcar.id',
  password: 'ttrentcar',
} as const;

/** TT = Tampa Taruno, pemilik rental. */
export const DEMO_USER_NAME = 'Tampa Taruno';

const DEMO_USER: AuthUser = {
  name: 'Tampa Taruno',
  email: DEMO_CREDENTIALS.email,
  role: 'Admin',
};

interface AuthState {
  user: AuthUser | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (email, password) => {
        const ok =
          email.trim().toLowerCase() === DEMO_CREDENTIALS.email &&
          password === DEMO_CREDENTIALS.password;
        if (ok) set({ user: DEMO_USER });
        return ok;
      },
      logout: () => set({ user: null }),
    }),
    {
      name: 'ttrc:auth',
      version: 1,
      /**
       * Identitas demo hanya ada satu. Kalau sesi lama masih tersimpan, ambil
       * ulang datanya dari `DEMO_USER` — kalau tidak, nama yang sudah diperbarui
       * tidak akan pernah muncul sampai pengguna keluar dan masuk lagi.
       */
      migrate: (persisted) => ({
        user: (persisted as { user?: AuthUser | null } | undefined)?.user ? DEMO_USER : null,
      }),
    },
  ),
);

import { Outlet } from 'react-router';

/**
 * Latar bermerek untuk layar tanpa login. Kartu putih naik dari bawah,
 * blok maroon di atas dengan aksen emas (blueprint §6.13).
 */
export function AuthLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-maroon-700">
      <div className="safe-t gutter-lg flex flex-1 flex-col justify-end pb-8 pt-12">
        {/* Varian tanpa latar maroon — ikon PWA biasa punya kotak maroon sendiri
            dan hilang di atas latar maroon layar ini. */}
        <img src="/icons/icon-mark.svg" alt="" aria-hidden="true" className="mb-5 size-14" />
        <p className="text-caption uppercase text-gold-300">Car Rental Management</p>
        <p className="mt-1 text-display text-white">TT Rent Car</p>
      </div>

      <div className="gutter-lg rounded-t-xl bg-surface pb-[calc(2rem+env(safe-area-inset-bottom))] pt-4">
        <span
          aria-hidden="true"
          className="mx-auto mb-5 block h-1 w-12 rounded-full bg-gold-400"
        />
        <div className="mx-auto w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

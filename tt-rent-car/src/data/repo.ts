import { useMemo } from 'react';
import type { BookingDetailed } from '@/types';
import { createCollectionStore } from './store/createCollectionStore';
import {
  ALL_STORES,
  useActivitiesStore,
  useBookingsStore,
  useClientsStore,
  useChatMessagesStore,
  useConversationsStore,
  useDriversStore,
  useExpensesStore,
  useInvoicesStore,
  useRemindersStore,
  useTrackingStore,
  useUnitsStore,
} from './store/collections';

/**
 * Satu-satunya pintu akses data. Komponen tidak boleh menyentuh seed,
 * store, atau localStorage langsung (blueprint aturan §8.6).
 *
 * Saat backend masuk, isi file ini yang diganti — komponen tidak disentuh.
 */

type CollectionStore<T extends { id: string }> = ReturnType<typeof createCollectionStore<T>>;

function collection<T extends { id: string }>(store: CollectionStore<T>) {
  return {
    /** Hook — dipakai di dalam komponen. */
    useAll: () => store((state) => state.items),
    useById: (id: string | undefined) =>
      store((state) => state.items.find((item) => item.id === id)),

    /** Non-reaktif — untuk event handler dan aksi. */
    all: () => store.getState().items,
    byId: (id: string | undefined) => store.getState().items.find((item) => item.id === id),
    add: (item: T) => store.getState().add(item),
    update: (id: string, patch: Partial<T>) => store.getState().update(id, patch),
    remove: (id: string) => store.getState().remove(id),
    reset: () => store.getState().reset(),
  };
}

export const repo = {
  units: collection(useUnitsStore),
  clients: collection(useClientsStore),
  drivers: collection(useDriversStore),
  bookings: collection(useBookingsStore),
  invoices: collection(useInvoicesStore),
  expenses: collection(useExpensesStore),
  tracking: collection(useTrackingStore),
  conversations: collection(useConversationsStore),
  chatMessages: collection(useChatMessagesStore),
  reminders: collection(useRemindersStore),
  activities: collection(useActivitiesStore),

  /** Kembalikan semua koleksi ke data contoh. */
  resetAll: () => ALL_STORES.forEach((store) => store.getState().reset()),
};

/** Booking sudah digabung dengan unit, klien, dan sopirnya. */
export function useBookingsDetailed(): BookingDetailed[] {
  const bookings = repo.bookings.useAll();
  const units = repo.units.useAll();
  const clients = repo.clients.useAll();
  const drivers = repo.drivers.useAll();

  return useMemo(() => {
    const unitById = new Map(units.map((unit) => [unit.id, unit]));
    const clientById = new Map(clients.map((client) => [client.id, client]));
    const driverById = new Map(drivers.map((driver) => [driver.id, driver]));

    return bookings.map((booking) => ({
      ...booking,
      unit: unitById.get(booking.unitId),
      client: clientById.get(booking.clientId),
      driver: booking.driverId ? driverById.get(booking.driverId) : undefined,
    }));
  }, [bookings, units, clients, drivers]);
}

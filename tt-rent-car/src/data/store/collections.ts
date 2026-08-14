import {
  ACTIVITIES,
  BOOKINGS,
  CLIENTS,
  CHAT_MESSAGES,
  CONVERSATIONS,
  DRIVERS,
  EXPENSES,
  INVOICES,
  REMINDERS,
  TRACKING_SESSIONS,
  UNITS,
} from '@/data/seed';
import { createCollectionStore } from './createCollectionStore';

/** Satu store per domain. Jangan dipanggil langsung dari komponen — lewat `repo`. */
export const useUnitsStore = createCollectionStore('units', UNITS);
export const useClientsStore = createCollectionStore('clients', CLIENTS);
export const useDriversStore = createCollectionStore('drivers', DRIVERS);
export const useBookingsStore = createCollectionStore('bookings', BOOKINGS);
export const useInvoicesStore = createCollectionStore('invoices', INVOICES);
export const useExpensesStore = createCollectionStore('expenses', EXPENSES);
export const useTrackingStore = createCollectionStore('tracking', TRACKING_SESSIONS);
export const useConversationsStore = createCollectionStore('conversations', CONVERSATIONS);
export const useChatMessagesStore = createCollectionStore('chatMessages', CHAT_MESSAGES);
export const useRemindersStore = createCollectionStore('reminders', REMINDERS);
export const useActivitiesStore = createCollectionStore('activities', ACTIVITIES);

export const ALL_STORES = [
  useUnitsStore,
  useClientsStore,
  useDriversStore,
  useBookingsStore,
  useInvoicesStore,
  useExpensesStore,
  useTrackingStore,
  useConversationsStore,
  useChatMessagesStore,
  useRemindersStore,
  useActivitiesStore,
];

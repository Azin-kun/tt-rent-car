import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import idCommon from './locales/id/common.json';
import idNav from './locales/id/nav.json';
import idAuth from './locales/id/auth.json';
import idDashboard from './locales/id/dashboard.json';
import idUnits from './locales/id/units.json';
import idBookings from './locales/id/bookings.json';
import idCalendar from './locales/id/calendar.json';
import idClients from './locales/id/clients.json';
import idDrivers from './locales/id/drivers.json';
import idPayments from './locales/id/payments.json';
import idExpenses from './locales/id/expenses.json';
import idTracking from './locales/id/tracking.json';
import idMessages from './locales/id/messages.json';
import idSettings from './locales/id/settings.json';
import enCommon from './locales/en/common.json';
import enNav from './locales/en/nav.json';
import enAuth from './locales/en/auth.json';
import enDashboard from './locales/en/dashboard.json';
import enUnits from './locales/en/units.json';
import enBookings from './locales/en/bookings.json';
import enCalendar from './locales/en/calendar.json';
import enClients from './locales/en/clients.json';
import enDrivers from './locales/en/drivers.json';
import enPayments from './locales/en/payments.json';
import enExpenses from './locales/en/expenses.json';
import enTracking from './locales/en/tracking.json';
import enMessages from './locales/en/messages.json';
import enSettings from './locales/en/settings.json';

export const SUPPORTED_LANGUAGES = ['id', 'en'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const LANGUAGE_STORAGE_KEY = 'ttrc:lang';

const resources = {
  id: { common: idCommon, nav: idNav, auth: idAuth, dashboard: idDashboard, units: idUnits, bookings: idBookings, calendar: idCalendar, clients: idClients, drivers: idDrivers, payments: idPayments, expenses: idExpenses, tracking: idTracking, messages: idMessages, settings: idSettings },
  en: { common: enCommon, nav: enNav, auth: enAuth, dashboard: enDashboard, units: enUnits, bookings: enBookings, calendar: enCalendar, clients: enClients, drivers: enDrivers, payments: enPayments, expenses: enExpenses, tracking: enTracking, messages: enMessages, settings: enSettings },
};

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'id',
    supportedLngs: [...SUPPORTED_LANGUAGES],
    ns: ['common', 'nav', 'auth', 'dashboard', 'units', 'bookings', 'calendar', 'clients', 'drivers', 'payments', 'expenses', 'tracking', 'messages', 'settings'],
    defaultNS: 'common',
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: ['localStorage'],
    },
  });

// Sinkronkan atribut lang di <html> supaya screen reader dan
// pemenggalan kata mengikuti bahasa aktif.
const syncHtmlLang = (lng: string) => {
  document.documentElement.lang = lng;
};
syncHtmlLang(i18n.resolvedLanguage ?? 'id');
i18n.on('languageChanged', syncHtmlLang);

export default i18n;

import {
  CalendarDays,
  Car,
  ClipboardCheck,
  LayoutGrid,
  MessageCircle,
  Menu,
  Receipt,
  Route,
  Settings,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  path: string;
  /** Kunci di namespace `nav`. */
  labelKey: string;
  icon: LucideIcon;
}

/**
 * 5 tab bawah — sidebar 9 item di referensi tidak muat di mobile (blueprint §6).
 *
 * Klien menempati tab utama, bukan Unit: pekerjaan harian kasir rental berputar
 * di sekitar penyewa (cari, daftarkan, cek dokumen), sedangkan armada jarang berubah.
 */
export const TAB_ITEMS: NavItem[] = [
  { path: '/', labelKey: 'dashboard', icon: LayoutGrid },
  { path: '/bookings', labelKey: 'bookings', icon: ClipboardCheck },
  { path: '/clients', labelKey: 'clients', icon: Users },
  { path: '/calendar', labelKey: 'calendar', icon: CalendarDays },
];

/** Item khusus tab "Lainnya" — membuka bottom sheet, bukan route. */
export const MORE_TAB: Pick<NavItem, 'labelKey' | 'icon'> = { labelKey: 'more', icon: Menu };

/** Isi sheet "Lainnya". */
export const MORE_ITEMS: NavItem[] = [
  { path: '/units', labelKey: 'units', icon: Car },
  { path: '/drivers', labelKey: 'drivers', icon: UserCog },
  { path: '/payments', labelKey: 'payments', icon: Wallet },
  { path: '/expenses', labelKey: 'expenses', icon: Receipt },
  { path: '/tracking', labelKey: 'tracking', icon: Route },
  { path: '/messages', labelKey: 'messages', icon: MessageCircle },
  { path: '/settings', labelKey: 'settings', icon: Settings },
];

/** Route yang bukan tab bawah — dipakai BottomNav untuk menandai tab "Lainnya" aktif. */
export const MORE_PATHS = MORE_ITEMS.map((item) => item.path);

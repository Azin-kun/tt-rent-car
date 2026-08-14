import { useMemo } from 'react';
import { isSameDay, isToday, isYesterday, parseISO } from 'date-fns';
import { repo, useBookingsDetailed } from '@/data/repo';
import { useFormat } from '@/lib/format';
import type { Activity, UnitType } from '@/types';

export interface MonthlyBucket {
  label: string;
  revenue: number;
  count: number;
  returned: number;
  cancelled: number;
}

export interface ActivityGroup {
  /** Kunci i18n di namespace `common` — `time.today` / `time.yesterday`, atau tanggal harfiah. */
  labelKey: string;
  label?: string;
  items: Activity[];
}

/** Selisih persen; 0 kalau pembanding kosong supaya tidak muncul Infinity. */
function deltaPercent(current: number, previous: number): number {
  if (previous === 0) return current === 0 ? 0 : 100;
  return ((current - previous) / previous) * 100;
}

export function useDashboardData(monthCount = 8) {
  const bookings = useBookingsDetailed();
  const units = repo.units.useAll();
  const reminders = repo.reminders.useAll();
  const activities = repo.activities.useAll();
  const f = useFormat();

  const months = useMemo(() => {
    const now = new Date();
    return Array.from({ length: monthCount }, (_, offset) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (monthCount - 1) + offset, 1);
      return { year: date.getFullYear(), monthIndex: date.getMonth() };
    });
  }, [monthCount]);

  const monthly = useMemo<MonthlyBucket[]>(
    () =>
      months.map(({ year, monthIndex }) => {
        const inMonth = bookings.filter((booking) => {
          const date = parseISO(booking.startDate);
          return date.getFullYear() === year && date.getMonth() === monthIndex;
        });

        return {
          label: f.month(monthIndex),
          revenue: inMonth
            .filter((booking) => booking.status !== 'cancelled')
            .reduce((sum, booking) => sum + booking.amount, 0),
          count: inMonth.length,
          returned: inMonth.filter((booking) => booking.status === 'returned').length,
          cancelled: inMonth.filter((booking) => booking.status === 'cancelled').length,
        };
      }),
    [bookings, months, f],
  );

  const kpi = useMemo(() => {
    const current = monthly.at(-1);
    const previous = monthly.at(-2);

    const totalStock = units.reduce((sum, unit) => sum + unit.stock, 0);
    const rented = bookings.filter((booking) => booking.status === 'ongoing').length;

    return {
      revenue: current?.revenue ?? 0,
      revenueDelta: deltaPercent(current?.revenue ?? 0, previous?.revenue ?? 0),
      newBookings: current?.count ?? 0,
      newBookingsDelta: deltaPercent(current?.count ?? 0, previous?.count ?? 0),
      rented,
      available: Math.max(0, totalStock - rented),
      totalStock,
    };
  }, [monthly, units, bookings]);

  const statusSlices = useMemo(
    () =>
      (['ongoing', 'upcoming', 'returned', 'cancelled'] as const).map((status) => ({
        status,
        value: bookings.filter((booking) => booking.status === status).length,
      })),
    [bookings],
  );

  const carTypes = useMemo(() => {
    const totals = new Map<UnitType, number>();
    for (const unit of units) {
      totals.set(unit.type, (totals.get(unit.type) ?? 0) + unit.stock);
    }
    const total = [...totals.values()].reduce((sum, value) => sum + value, 0);

    return [...totals.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([type, stock]) => ({
        type,
        stock,
        share: total > 0 ? (stock / total) * 100 : 0,
      }));
  }, [units]);

  /** Yang sedang berjalan lebih dulu, lalu yang akan datang — itu yang butuh perhatian. */
  const recentBookings = useMemo(() => {
    const priority = { ongoing: 0, upcoming: 1, returned: 2, cancelled: 3 } as const;
    return [...bookings]
      .sort(
        (a, b) =>
          priority[a.status] - priority[b.status] || b.startDate.localeCompare(a.startDate),
      )
      .slice(0, 5);
  }, [bookings]);

  const upcomingReminders = useMemo(
    () => [...reminders].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4),
    [reminders],
  );

  const activityGroups = useMemo<ActivityGroup[]>(() => {
    const groups: ActivityGroup[] = [];

    for (const activity of activities) {
      const date = parseISO(activity.timestamp);
      const labelKey = isToday(date) ? 'time.today' : isYesterday(date) ? 'time.yesterday' : '';
      const label = labelKey ? undefined : f.date(activity.timestamp, 'weekday');

      const last = groups.at(-1);
      const sameGroup = last && (labelKey ? last.labelKey === labelKey : last.label === label);
      const sameDay =
        last?.items[0] && isSameDay(parseISO(last.items[0].timestamp), date);

      if (sameGroup && sameDay) last.items.push(activity);
      else groups.push({ labelKey, label, items: [activity] });
    }

    return groups.slice(0, 3);
  }, [activities, f]);

  const busiestMonthIndex = useMemo(
    () =>
      monthly.reduce(
        (best, month, index) => (month.count > monthly[best].count ? index : best),
        0,
      ),
    [monthly],
  );

  return {
    monthly,
    kpi,
    statusSlices,
    carTypes,
    recentBookings,
    upcomingReminders,
    activityGroups,
    busiestMonthIndex,
  };
}

import { useMemo, useState } from 'react';
import { Ban, CalendarClock, CheckCircle2, Clock, ListFilter, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { parseISO } from 'date-fns';
import { DivergingBars } from '@/components/charts';
import { BookingRow } from '@/components/data/BookingRow';
import { StatCard } from '@/components/data/StatCard';
import { Fab } from '@/components/layout/Fab';
import { Button, Card, CardBody, CardHeader, Chip, EmptyState, Input } from '@/components/ui';
import { repo, useBookingsDetailed } from '@/data/repo';
import { useFormat } from '@/lib/format';
import type { BookingDetailed, BookingStatus } from '@/types';
import { BookingDetailSheet } from './BookingDetailSheet';
import {
  BookingFilterSheet,
  EMPTY_BOOKING_FILTER,
  type BookingFilterValue,
} from './BookingFilterSheet';
import { BookingFormSheet } from './BookingFormSheet';

const STATUS_CHIPS: ('all' | BookingStatus)[] = [
  'all',
  'upcoming',
  'ongoing',
  'returned',
  'cancelled',
];

const MONTH_COUNT = 8;

export function BookingsPage() {
  const { t } = useTranslation(['bookings', 'common']);
  const f = useFormat();
  const bookings = useBookingsDetailed();
  const units = repo.units.useAll();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | BookingStatus>('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [selected, setSelected] = useState<BookingDetailed | null>(null);
  const [filter, setFilter] = useState<BookingFilterValue>(EMPTY_BOOKING_FILTER);

  const monthly = useMemo(() => {
    const now = new Date();
    return Array.from({ length: MONTH_COUNT }, (_, offset) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (MONTH_COUNT - 1) + offset, 1);
      const inMonth = bookings.filter((booking) => {
        const start = parseISO(booking.startDate);
        return start.getFullYear() === date.getFullYear() && start.getMonth() === date.getMonth();
      });

      return {
        label: f.month(date.getMonth()),
        upcoming: inMonth.filter((booking) => booking.status === 'upcoming').length,
        pending: inMonth.filter((booking) => booking.paymentStatus !== 'paid').length,
        returned: inMonth.filter((booking) => booking.status === 'returned').length,
        cancelled: inMonth.filter((booking) => booking.status === 'cancelled').length,
      };
    });
  }, [bookings, f]);

  const totals = useMemo(
    () => ({
      upcoming: bookings.filter((booking) => booking.status === 'upcoming').length,
      pending: bookings.filter(
        (booking) => booking.paymentStatus !== 'paid' && booking.status !== 'cancelled',
      ).length,
      cancelled: bookings.filter((booking) => booking.status === 'cancelled').length,
      completed: bookings.filter((booking) => booking.status === 'returned').length,
    }),
    [bookings],
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const unitTypeById = new Map(units.map((unit) => [unit.id, unit.type]));

    const filtered = bookings.filter((booking) => {
      if (status !== 'all' && booking.status !== status) return false;
      if (filter.payments.length > 0 && !filter.payments.includes(booking.paymentStatus)) {
        return false;
      }
      if (filter.types.length > 0) {
        const type = unitTypeById.get(booking.unitId);
        if (!type || !filter.types.includes(type)) return false;
      }
      if (!needle) return true;
      return (
        booking.code.toLowerCase().includes(needle) ||
        (booking.client?.name.toLowerCase().includes(needle) ?? false) ||
        (booking.unit?.name.toLowerCase().includes(needle) ?? false)
      );
    });

    const sorters: Record<BookingFilterValue['sort'], (a: BookingDetailed, b: BookingDetailed) => number> = {
      newest: (a, b) => b.startDate.localeCompare(a.startDate),
      oldest: (a, b) => a.startDate.localeCompare(b.startDate),
      amountDesc: (a, b) => b.amount - a.amount,
      amountAsc: (a, b) => a.amount - b.amount,
    };

    return [...filtered].sort(sorters[filter.sort]);
  }, [bookings, units, query, status, filter]);

  const filterCount = filter.types.length + filter.payments.length;
  const filterActive = filterCount > 0 || filter.sort !== 'newest';

  return (
    <>
      <div className="scroll-x -mx-4 flex gap-2 px-4">
        {STATUS_CHIPS.map((key) => (
          <Chip
            key={key}
            selected={status === key}
            onClick={() => setStatus(key)}
            count={
              key === 'all'
                ? bookings.length
                : bookings.filter((booking) => booking.status === key).length
            }
          >
            {key === 'all' ? t('bookings:filter.all') : t(`common:status.${key}`)}
          </Chip>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon={CalendarClock}
          label={t('bookings:kpi.upcoming')}
          value={f.number(totals.upcoming)}
          sparkline={monthly.map((month) => month.upcoming)}
        />
        <StatCard
          icon={Clock}
          label={t('bookings:kpi.pending')}
          value={f.number(totals.pending)}
          sparkline={monthly.map((month) => month.pending)}
          seriesIndex={1}
        />
        <StatCard
          icon={Ban}
          label={t('bookings:kpi.cancelled')}
          value={f.number(totals.cancelled)}
          sparkline={monthly.map((month) => month.cancelled)}
          seriesIndex={2}
        />
        <StatCard
          icon={CheckCircle2}
          label={t('bookings:kpi.completed')}
          value={f.number(totals.completed)}
          sparkline={monthly.map((month) => month.returned)}
          seriesIndex={3}
        />
      </div>

      <Card>
        <CardHeader title={t('bookings:chart.title')} />
        <CardBody className="pt-3">
          <DivergingBars
            data={monthly.map((month) => ({
              label: month.label,
              positive: month.returned,
              negative: month.cancelled,
            }))}
            positiveName={t('common:status.returned')}
            negativeName={t('common:status.cancelled')}
            formatValue={f.number}
            formatAxis={f.number}
            ariaLabel={t('bookings:chart.title')}
          />
        </CardBody>
      </Card>

      <div className="flex items-end gap-2">
        <Input
          icon={Search}
          placeholder={t('bookings:searchPlaceholder')}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Button
          variant={filterActive ? 'primary' : 'secondary'}
          icon={ListFilter}
          onClick={() => setFilterOpen(true)}
          aria-label={t('common:action.filter')}
        >
          {filterCount > 0 ? String(filterCount) : ''}
        </Button>
      </div>

      <p className="num -mb-1 text-body-sm text-muted">
        {t('bookings:count', { count: visible.length })}
      </p>

      {visible.length === 0 ? (
        <EmptyState title={t('bookings:empty')} description={t('bookings:emptyHint')} />
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.slice(0, 30).map((booking) => (
            <li key={booking.id}>
              <BookingRow booking={booking} onClick={() => setSelected(booking)} />
            </li>
          ))}
        </ul>
      )}

      <Fab label={t('bookings:addBooking')} onClick={() => setFormOpen(true)} />

      <BookingFilterSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        value={filter}
        onApply={setFilter}
      />
      <BookingFormSheet open={formOpen} onClose={() => setFormOpen(false)} />
      <BookingDetailSheet booking={selected} onClose={() => setSelected(null)} />
    </>
  );
}

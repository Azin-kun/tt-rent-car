import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { addWeeks, startOfWeek } from 'date-fns';
import { Button, Card, CardBody, EmptyState, IconButton, Tabs } from '@/components/ui';
import { useFormat } from '@/lib/format';
import { cn } from '@/lib/cn';
import { DateStrip } from './DateStrip';
import { ScheduleDetailSheet } from './ScheduleDetailSheet';
import { dayKeyOf, useCalendarEvents, type CalendarEvent } from './useCalendarEvents';

type TabKey = 'all' | 'pickup' | 'return';

const WEEK_OPTIONS = { weekStartsOn: 1 } as const;

export function CalendarPage() {
  const { t } = useTranslation(['calendar', 'common']);
  const f = useFormat();
  const { byDay, countByDay } = useCalendarEvents();

  const today = useMemo(() => new Date(), []);
  const [selected, setSelected] = useState(today);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(today, WEEK_OPTIONS));
  const [tab, setTab] = useState<TabKey>('all');
  const [openEvent, setOpenEvent] = useState<CalendarEvent | null>(null);

  const events = useMemo(() => {
    const all = byDay.get(dayKeyOf(selected)) ?? [];
    return tab === 'all' ? all : all.filter((event) => event.kind === tab);
  }, [byDay, selected, tab]);

  const shiftWeek = (delta: number) => {
    setWeekStart((current) => addWeeks(current, delta));
    // Pindahkan pilihan ke hari yang sama di minggu tujuan, bukan reset ke Senin.
    setSelected((current) => addWeeks(current, delta));
  };

  const goToday = () => {
    setWeekStart(startOfWeek(today, WEEK_OPTIONS));
    setSelected(today);
  };

  return (
    <>
      <div className="flex items-center gap-1">
        <IconButton
          icon={ChevronLeft}
          variant="secondary"
          label={t('calendar:prevWeek')}
          onClick={() => shiftWeek(-1)}
        />
        {/* Judul mengikuti tanggal terpilih, bukan awal minggu: minggu yang
            menyeberang bulan (31 Agu – 6 Sep) akan salah label kalau pakai awal minggu. */}
        <h2 className="min-w-0 flex-1 truncate text-center text-h2 text-ink">
          {f.monthYear(selected.toISOString())}
        </h2>
        <IconButton
          icon={ChevronRight}
          variant="secondary"
          label={t('calendar:nextWeek')}
          onClick={() => shiftWeek(1)}
        />
      </div>

      <DateStrip
        weekStart={weekStart}
        selected={selected}
        onSelect={setSelected}
        countByDay={countByDay}
      />

      <div className="flex items-center justify-between gap-3">
        <Button size="sm" variant="secondary" icon={CalendarDays} onClick={goToday}>
          {t('calendar:today')}
        </Button>
        <p className="num text-body-sm text-muted">
          {t('calendar:agenda.count', { count: events.length })}
        </p>
      </div>

      <Tabs
        className="w-full"
        label={t('calendar:tab.all')}
        value={tab}
        onChange={setTab}
        items={(['all', 'pickup', 'return'] as TabKey[]).map((key) => ({
          value: key,
          label: t(`calendar:tab.${key}`),
        }))}
      />

      {events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={t('calendar:agenda.empty')}
          description={t('calendar:agenda.emptyHint')}
        />
      ) : (
        <ul className="flex flex-col gap-2">
          {events.map((event) => (
            <li key={event.id}>
              <button
                type="button"
                onClick={() => setOpenEvent(event)}
                className={cn(
                  'flex w-full items-start gap-3 rounded-md border border-border',
                  'bg-surface p-3 text-left hover:bg-gold-50',
                )}
              >
                <span className="num w-12 shrink-0 text-body-sm font-semibold text-ink">
                  {event.time}
                </span>

                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      'inline-flex rounded-full px-2 py-0.5 text-caption font-medium',
                      event.kind === 'pickup'
                        ? 'bg-gold-100 text-gold-900'
                        : 'bg-maroon-50 text-maroon-700',
                    )}
                  >
                    {t(`calendar:event.${event.kind}`)}
                  </span>
                  <span className="mt-1 block truncate text-body text-ink">
                    {event.booking.client?.name}
                  </span>
                  <span className="block truncate text-body-sm text-muted">
                    {event.booking.unit?.name}
                  </span>
                </span>

                <span className="num shrink-0 text-caption uppercase text-muted">
                  {event.booking.code}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Card>
        <CardBody className="flex flex-wrap gap-4 py-3">
          <span className="flex items-center gap-2 text-body-sm text-ink-soft">
            <span className="size-2.5 rounded-full bg-gold-500" aria-hidden="true" />
            {t('calendar:legend.pickup')}
          </span>
          <span className="flex items-center gap-2 text-body-sm text-ink-soft">
            <span className="size-2.5 rounded-full bg-maroon-700" aria-hidden="true" />
            {t('calendar:legend.return')}
          </span>
        </CardBody>
      </Card>

      <ScheduleDetailSheet event={openEvent} onClose={() => setOpenEvent(null)} />
    </>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { MessageCircle, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge, Button, Chip, EmptyState, Input, Sheet, useToast } from '@/components/ui';
import { repo, useBookingsDetailed } from '@/data/repo';
import { useFormat } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { TrackingSession, TripStatus } from '@/types';
import { TrackingMap } from './TrackingMap';

const STATUS_CHIPS: ('all' | TripStatus)[] = ['all', 'onTrip', 'returned'];

/** Panel duduk di atas bottom nav supaya navigasi tetap terjangkau. */
const NAV_OFFSET = 'calc(3.5rem + env(safe-area-inset-bottom))';
const MAP_HEIGHT = 'calc(100dvh - 3.5rem - 3.5rem - 16dvh)';

export function TrackingPage() {
  const { t } = useTranslation(['tracking', 'common', 'bookings']);
  const f = useFormat();
  const toast = useToast();

  const sessions = repo.tracking.useAll();
  const units = repo.units.useAll();
  const clients = repo.clients.useAll();
  const bookings = useBookingsDetailed();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | TripStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [snap, setSnap] = useState(1);

  const unitById = useMemo(() => new Map(units.map((unit) => [unit.id, unit])), [units]);
  const clientById = useMemo(
    () => new Map(clients.map((client) => [client.id, client])),
    [clients],
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return sessions.filter((session) => {
      if (status !== 'all' && session.status !== status) return false;
      if (!needle) return true;
      return (
        (unitById.get(session.unitId)?.name.toLowerCase().includes(needle) ?? false) ||
        (clientById.get(session.clientId)?.name.toLowerCase().includes(needle) ?? false)
      );
    });
  }, [sessions, status, query, unitById, clientById]);

  // Pilih sesi pertama begitu data siap, dan jangan biarkan pilihan tersaring hilang.
  useEffect(() => {
    if (visible.length === 0) return;
    if (!selectedId || !visible.some((session) => session.id === selectedId)) {
      setSelectedId(visible[0].id);
    }
  }, [visible, selectedId]);

  const selected = sessions.find((session) => session.id === selectedId) ?? null;
  const selectedUnit = selected ? unitById.get(selected.unitId) : undefined;
  const selectedClient = selected ? clientById.get(selected.clientId) : undefined;
  const selectedBooking = selected
    ? bookings.find((booking) => booking.id === selected.bookingId)
    : undefined;

  const pick = (session: TrackingSession) => {
    setSelectedId(session.id);
    if (snap === 0) setSnap(1);
  };

  return (
    <>
      {/* `isolate z-0` mengurung z-index internal Leaflet (pane-nya sampai 800).
          Tanpa ini peta menimpa bottom sheet dan gagang tariknya tidak bisa disentuh. */}
      <div className="bleed relative isolate z-0 -mt-4 overflow-hidden">
        <TrackingMap
          sessions={visible}
          selected={selected}
          onSelect={pick}
          height={MAP_HEIGHT}
        />
      </div>

      <Sheet
        open
        modal={false}
        bottomOffset={NAV_OFFSET}
        onClose={() => setSnap(0)}
        snapPoints={[16, 48, 88]}
        snapIndex={snap}
        onSnapChange={setSnap}
      >
        {selected ? (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-h3 text-ink">{selectedUnit?.name}</p>
                <p className="truncate text-body-sm text-muted">{selectedClient?.name}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <Badge status={selected.status} />
                <span className="num text-body-sm text-ink">{f.km(selected.distanceKm)}</span>
              </div>
            </div>

            <dl className="mt-4 border-t border-border pt-3">
              <h3 className="mb-1 text-caption uppercase text-muted">
                {t('tracking:info.title')}
              </h3>
              {[
                [t('tracking:info.driver'), selectedBooking?.driver?.name ?? t('bookings:form.noDriver')],
                [t('tracking:info.period'), f.dateRange(selected.startDate, selected.endDate)],
                [t('tracking:info.tripTime'), f.duration(selected.tripMinutes)],
                [t('tracking:info.distance'), f.km(selected.distanceKm)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-baseline justify-between gap-3 border-b border-border py-2.5 last:border-0"
                >
                  <dt className="shrink-0 text-body-sm text-muted">{label}</dt>
                  <dd className="num min-w-0 truncate text-body-sm text-ink">{value}</dd>
                </div>
              ))}
            </dl>

            <Button
              className="mt-3"
              fullWidth
              variant="secondary"
              icon={MessageCircle}
              onClick={() => toast.show(t('tracking:info.message'), 'attention')}
            >
              {t('tracking:info.message')}
            </Button>
          </>
        ) : (
          <EmptyState title={t('tracking:empty')} description={t('tracking:emptyHint')} />
        )}

        <section className="mt-5 border-t border-border pt-4">
          <h3 className="mb-2 text-caption uppercase text-muted">{t('tracking:list.title')}</h3>

          <Input
            icon={Search}
            placeholder={t('tracking:searchPlaceholder')}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          <div className="scroll-x -mx-4 mt-3 flex gap-2 px-4">
            {STATUS_CHIPS.map((key) => (
              <Chip
                key={key}
                selected={status === key}
                onClick={() => setStatus(key)}
                count={
                  key === 'all'
                    ? sessions.length
                    : sessions.filter((session) => session.status === key).length
                }
              >
                {key === 'all' ? t('tracking:all') : t(`common:status.${key}`)}
              </Chip>
            ))}
          </div>

          <p className="num mt-3 text-body-sm text-muted">
            {t('tracking:count', { count: visible.length })}
          </p>

          <ul className="mt-2 flex flex-col gap-2">
            {visible.map((session) => (
              <li key={session.id}>
                <button
                  type="button"
                  onClick={() => pick(session)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-md border p-3 text-left transition-colors',
                    session.id === selectedId
                      ? 'border-maroon-300 bg-maroon-50'
                      : 'border-border bg-surface hover:bg-gold-50',
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body text-ink">
                      {unitById.get(session.unitId)?.name}
                    </span>
                    <span className="block truncate text-body-sm text-muted">
                      {clientById.get(session.clientId)?.name}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <Badge status={session.status} />
                    <span className="num text-caption text-muted">
                      {f.km(session.distanceKm)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </Sheet>
    </>
  );
}

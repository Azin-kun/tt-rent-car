import { useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, Car, Plus, Search, Trash2, Users } from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Chip,
  EmptyState,
  ErrorState,
  IconButton,
  Input,
  ProgressBar,
  Select,
  Sheet,
  SkeletonList,
  StatusDot,
  Tabs,
  useToast,
} from '@/components/ui';
import { AreaTrend, BarSeries, DivergingBars, Donut, Sparkline } from '@/components/charts';
import { ALL_STATUS_KEYS } from '@/lib/status';
import { useFormat } from '@/lib/format';
import { repo, useBookingsDetailed } from '@/data/repo';
import { SUPPORTED_LANGUAGES, type Language } from '@/i18n';

/** Halaman verifikasi Fase 1 — setiap komponen × varian × state. Bukan layar produk. */

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader title={title} />
      <CardBody className="pt-3">{children}</CardBody>
    </Card>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

function LanguageToggle() {
  const { i18n, t } = useTranslation();
  const active = (i18n.resolvedLanguage ?? 'id') as Language;
  return (
    <Tabs
      label={t('lang.label')}
      value={active}
      onChange={(lng) => void i18n.changeLanguage(lng)}
      items={SUPPORTED_LANGUAGES.map((lng) => ({ value: lng, label: t(`lang.${lng}`) }))}
    />
  );
}

/** Bukti Fase 4: lima chart dengan data asli dari repo. */
function ChartsSection() {
  const { t } = useTranslation();
  const f = useFormat();
  const bookings = repo.bookings.useAll();
  const expenses = repo.expenses.useAll();
  const units = repo.units.useAll();

  const months = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 8 }, (_, offset) => {
      const date = new Date(now.getFullYear(), now.getMonth() - 7 + offset, 1);
      return { year: date.getFullYear(), monthIndex: date.getMonth() };
    });
  }, []);

  const monthly = useMemo(
    () =>
      months.map(({ year, monthIndex }) => {
        const inMonth = bookings.filter((booking) => {
          const date = new Date(booking.startDate);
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

  const statusSlices = useMemo(
    () =>
      (['ongoing', 'upcoming', 'returned', 'cancelled'] as const).map((status) => ({
        label: t(`status.${status}`),
        value: bookings.filter((booking) => booking.status === status).length,
      })),
    [bookings, t],
  );

  const expenseSlices = useMemo(() => {
    const totals = new Map<string, number>();
    for (const expense of expenses) {
      totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amount);
    }
    return [...totals.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([category, value]) => ({ label: t(`expense.category.${category}`), value }));
  }, [expenses, t]);

  const busiestMonth = monthly.reduce(
    (best, month, index) => (month.count > monthly[best].count ? index : best),
    0,
  );

  return (
    <Section title="Chart">
      <div className="flex flex-col gap-6">
        <div>
          <p className="mb-2 text-body-sm text-muted">AreaTrend · pendapatan per bulan</p>
          <AreaTrend
            data={monthly.map((month) => ({ label: month.label, value: month.revenue }))}
            formatValue={f.currency}
            formatAxis={f.currencyCompact}
            ariaLabel="Pendapatan delapan bulan terakhir"
          />
        </div>

        <div>
          <p className="mb-2 text-body-sm text-muted">BarSeries · jumlah booking, bulan tersibuk disorot</p>
          <BarSeries
            data={monthly.map((month) => ({ label: month.label, value: month.count }))}
            formatValue={f.number}
            formatAxis={f.number}
            highlightIndex={busiestMonth}
            ariaLabel="Jumlah booking per bulan"
          />
        </div>

        <div>
          <p className="mb-2 text-body-sm text-muted">DivergingBars · kembali vs batal</p>
          <DivergingBars
            data={monthly.map((month) => ({
              label: month.label,
              positive: month.returned,
              negative: month.cancelled,
            }))}
            positiveName={t('status.returned')}
            negativeName={t('status.cancelled')}
            formatValue={f.number}
            formatAxis={f.number}
            ariaLabel="Booking kembali dibanding batal per bulan"
          />
        </div>

        <div>
          <p className="mb-2 text-body-sm text-muted">Donut · status sewa</p>
          <Donut
            data={statusSlices}
            formatValue={f.number}
            formatPercent={f.percent}
            centerLabel={t('nav:bookings', { defaultValue: 'Booking' })}
            centerValue={f.number(bookings.length)}
            ariaLabel="Sebaran status sewa"
          />
        </div>

        <div>
          <p className="mb-2 text-body-sm text-muted">Donut · pengeluaran per kategori (6 irisan)</p>
          <Donut
            data={expenseSlices}
            formatValue={f.currency}
            formatPercent={f.percent}
            centerValue={f.currencyCompact(expenseSlices.reduce((sum, slice) => sum + slice.value, 0))}
            ariaLabel="Sebaran pengeluaran per kategori"
          />
        </div>

        <div className="flex items-center gap-4">
          <p className="flex-1 text-body-sm text-muted">Sparkline · km bulanan unit pertama</p>
          <Sparkline values={units[0]?.monthlyKm.map((month) => month.km) ?? []} />
        </div>
      </div>
    </Section>
  );
}

/** Bukti Fase 3: repo, format, dan i18n bekerja bersama. */
function DataSection() {
  const { t } = useTranslation();
  const f = useFormat();
  const bookings = useBookingsDetailed();

  const counts: [string, number][] = [
    ['units', repo.units.useAll().length],
    ['bookings', bookings.length],
    ['clients', repo.clients.useAll().length],
    ['drivers', repo.drivers.useAll().length],
    ['invoices', repo.invoices.useAll().length],
    ['expenses', repo.expenses.useAll().length],
    ['tracking', repo.tracking.useAll().length],
    ['conversations', repo.conversations.useAll().length],
    ['reminders', repo.reminders.useAll().length],
    ['activities', repo.activities.useAll().length],
  ];

  return (
    <Section title="Data & format">
      <div className="flex flex-col gap-4">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
          {counts.map(([label, count]) => (
            <li key={label} className="flex justify-between text-body-sm">
              <span className="text-muted">{label}</span>
              <span className="num font-medium text-ink">{count}</span>
            </li>
          ))}
        </ul>

        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-t border-border pt-3 text-body-sm">
          <dt className="text-muted">currency</dt>
          <dd className="num text-ink">{f.currency(2_500_000)}</dd>
          <dt className="text-muted">compact</dt>
          <dd className="num text-ink">{f.currencyCompact(18_450_000)}</dd>
          <dt className="text-muted">date</dt>
          <dd className="num text-ink">{f.date(new Date().toISOString(), 'long')}</dd>
          <dt className="text-muted">duration</dt>
          <dd className="num text-ink">{f.duration(759)}</dd>
          <dt className="text-muted">km</dt>
          <dd className="num text-ink">{f.km(18_320)}</dd>
        </dl>

        <ul className="flex flex-col gap-2 border-t border-border pt-3">
          {bookings.slice(0, 3).map((booking) => (
            <li key={booking.id} className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <p className="truncate text-body-sm text-ink">
                  {booking.client?.name} · {booking.unit?.name}
                </p>
                <p className="num truncate text-caption text-muted">
                  {f.dateRange(booking.startDate, booking.endDate)} · {f.currency(booking.amount)}
                </p>
              </div>
              <Badge status={booking.status} />
            </li>
          ))}
        </ul>

        <p className="text-caption text-muted">
          {t('unit.about.mpv')}
        </p>
      </div>
    </Section>
  );
}

export function KitchenSink() {
  const { t } = useTranslation();
  const toast = useToast();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const [tab, setTab] = useState('all');

  return (
    // `contents` supaya anak-anaknya ikut flex column milik AppShell.
    <div className="contents">
      <div className="contents">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-body-sm text-muted">Fase 1 — design system</p>
          <LanguageToggle />
        </div>

        <Section title="Button">
          <div className="flex flex-col gap-3">
            <Row>
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger" icon={Trash2}>
                Danger
              </Button>
            </Row>
            <Row>
              <Button size="sm" icon={Plus}>
                Small
              </Button>
              <Button size="sm" variant="secondary">
                Small
              </Button>
              <Button loading>Loading</Button>
              <Button disabled>Disabled</Button>
            </Row>
            <Button fullWidth icon={Plus}>
              {t('action.add')}
            </Button>
            <Row>
              <IconButton icon={Search} label={t('action.search')} />
              <IconButton icon={Bell} label="Notifikasi" variant="secondary" />
              <IconButton icon={Plus} label={t('action.add')} variant="primary" />
            </Row>
          </div>
        </Section>

        <Section title="Badge — semua status">
          <Row>
            {ALL_STATUS_KEYS.map((status) => (
              <Badge key={status} status={status} />
            ))}
          </Row>
          <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
            <Row>
              <Badge tone="neutral" showIcon={false}>
                Sedan
              </Badge>
              <Badge tone="attention" size="md">
                8 Unit
              </Badge>
            </Row>
            <Row>
              <StatusDot status="onDuty" />
              <StatusDot status="sickLeave" />
              <StatusDot status="onTrip" />
            </Row>
          </div>
        </Section>

        <Section title="Avatar & Chip">
          <div className="flex flex-col gap-3">
            <Row>
              <Avatar name="Budi Santoso" size="sm" />
              <Avatar name="Siti Rahayu" size="md" status="positive" />
              <Avatar name="Andi Wijaya" size="lg" status="critical" />
              <Avatar name="Gagal Muat" src="/tidak-ada.png" size="md" />
            </Row>
            <div className="scroll-x -mx-4 flex gap-2 px-4">
              {['all', 'available', 'ongoing', 'maintenance'].map((key) => (
                <Chip
                  key={key}
                  selected={filter === key}
                  onClick={() => setFilter(key)}
                  count={key === 'all' ? 12 : 3}
                >
                  {key === 'all' ? 'Semua' : t(`status.${key}`)}
                </Chip>
              ))}
            </div>
            <Tabs
              label="Contoh tab"
              value={tab}
              onChange={setTab}
              items={[
                { value: 'all', label: 'Semua' },
                { value: 'pickup', label: 'Pickup' },
                { value: 'return', label: 'Return' },
              ]}
            />
          </div>
        </Section>

        <Section title="Form">
          <div className="flex flex-col gap-4">
            <Input label="Nama klien" placeholder="Masukkan nama" icon={Users} />
            <Input label="Email" defaultValue="salah" error="Format email tidak valid" />
            <Input label="Kode unit" hint="Contoh: B 1234 XYZ" disabled placeholder="Nonaktif" />
            <Select
              label="Tipe mobil"
              icon={Car}
              defaultValue="suv"
              options={[
                { value: 'sedan', label: 'Sedan' },
                { value: 'suv', label: 'SUV' },
                { value: 'mpv', label: 'MPV' },
              ]}
            />
          </div>
        </Section>

        <Section title="ProgressBar">
          <div className="flex flex-col gap-4">
            <ProgressBar label="Sedan" value={30} showValue />
            <ProgressBar label="SUV" value={25} showValue barClassName="bg-maroon-700" />
            <ProgressBar value={70} />
          </div>
        </Section>

        <Section title="Skeleton">
          <SkeletonList count={2} />
        </Section>

        <Section title="Empty & Error">
          <div className="flex flex-col gap-3">
            <EmptyState icon={Car} action={<Button size="sm" icon={Plus}>{t('action.add')}</Button>} />
            <ErrorState description="Gagal memuat data unit." onRetry={() => toast.show('Mencoba lagi…', 'neutral')} />
          </div>
        </Section>

        <Section title="Sheet & Toast">
          <div className="flex flex-col gap-3">
            <Button variant="secondary" fullWidth onClick={() => setSheetOpen(true)}>
              Buka bottom sheet
            </Button>
            <Row>
              <Button size="sm" onClick={() => toast.show('Booking tersimpan')}>
                Toast positif
              </Button>
              <Button size="sm" variant="secondary" onClick={() => toast.show('Menunggu pembayaran', 'attention')}>
                Perhatian
              </Button>
              <Button size="sm" variant="danger" onClick={() => toast.show('Gagal menyimpan', 'critical')}>
                Kritis
              </Button>
            </Row>
          </div>
        </Section>
        <DataSection />
        <ChartsSection />
      </div>

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Detail Jadwal"
        snapPoints={[35, 60, 90]}
        footer={
          <Button fullWidth onClick={() => setSheetOpen(false)}>
            {t('action.save')}
          </Button>
        }
      >
        <p className="text-body text-ink-soft">
          Tarik gagang di atas untuk pindah snap (35% / 60% / 90%). Tarik jauh ke bawah untuk menutup.
          Tekan Esc atau ketuk latar juga menutup.
        </p>
        <div className="mt-4 flex flex-col gap-3">
          <SkeletonList count={3} />
        </div>
      </Sheet>
    </div>
  );
}

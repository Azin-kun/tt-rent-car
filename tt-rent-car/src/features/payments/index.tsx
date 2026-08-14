import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { parseISO } from 'date-fns';
import { Badge, Chip, EmptyState, Input } from '@/components/ui';
import { StatCard } from '@/components/data/StatCard';
import { Fab } from '@/components/layout/Fab';
import { useToast } from '@/components/ui';
import { repo } from '@/data/repo';
import { useFormat } from '@/lib/format';
import type { InvoiceStatus } from '@/types';
import { InvoiceDetailSheet, type InvoiceDetailed } from './InvoiceDetailSheet';

const STATUS_CHIPS: ('all' | InvoiceStatus)[] = ['all', 'completed', 'awaiting', 'overdue'];
const MONTH_COUNT = 8;

export function PaymentsPage() {
  const { t } = useTranslation(['payments', 'common']);
  const f = useFormat();
  const toast = useToast();

  const invoices = repo.invoices.useAll();
  const clients = repo.clients.useAll();
  const units = repo.units.useAll();
  const bookings = repo.bookings.useAll();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | InvoiceStatus>('all');
  const [selected, setSelected] = useState<InvoiceDetailed | null>(null);

  const detailed = useMemo<InvoiceDetailed[]>(() => {
    const clientById = new Map(clients.map((client) => [client.id, client]));
    const unitById = new Map(units.map((unit) => [unit.id, unit]));
    const bookingById = new Map(bookings.map((booking) => [booking.id, booking]));

    return invoices.map((invoice) => ({
      ...invoice,
      client: clientById.get(invoice.clientId),
      unit: unitById.get(invoice.unitId),
      bookingCode: bookingById.get(invoice.bookingId)?.code,
    }));
  }, [invoices, clients, units, bookings]);

  const totals = useMemo(() => {
    const sum = (target: InvoiceStatus) =>
      detailed
        .filter((invoice) => invoice.status === target)
        .reduce((total, invoice) => total + invoice.amount, 0);
    const count = (target: InvoiceStatus) =>
      detailed.filter((invoice) => invoice.status === target).length;

    return {
      completed: { amount: sum('completed'), count: count('completed') },
      awaiting: { amount: sum('awaiting'), count: count('awaiting') },
      overdue: { amount: sum('overdue'), count: count('overdue') },
    };
  }, [detailed]);

  /** Deret bulanan per status — dipakai sparkline di kartu KPI. */
  const monthly = useMemo(() => {
    const now = new Date();
    return Array.from({ length: MONTH_COUNT }, (_, offset) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (MONTH_COUNT - 1) + offset, 1);
      const inMonth = detailed.filter((invoice) => {
        const due = parseISO(invoice.dueDate);
        return due.getFullYear() === date.getFullYear() && due.getMonth() === date.getMonth();
      });
      return {
        completed: inMonth.filter((invoice) => invoice.status === 'completed').length,
        awaiting: inMonth.filter((invoice) => invoice.status === 'awaiting').length,
        overdue: inMonth.filter((invoice) => invoice.status === 'overdue').length,
      };
    });
  }, [detailed]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = detailed.filter((invoice) => {
      if (status !== 'all' && invoice.status !== status) return false;
      if (!needle) return true;
      return (
        invoice.code.toLowerCase().includes(needle) ||
        (invoice.client?.name.toLowerCase().includes(needle) ?? false) ||
        (invoice.unit?.name.toLowerCase().includes(needle) ?? false)
      );
    });

    return [...filtered].sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  }, [detailed, query, status]);

  return (
    <>
      <div className="scroll-x -mx-4 flex gap-3 px-4">
        <StatCard
          className="w-44 shrink-0"
          icon={CheckCircle2}
          label={t('payments:kpi.completed')}
          value={f.currencyCompact(totals.completed.amount)}
          sparkline={monthly.map((month) => month.completed)}
        />
        <StatCard
          className="w-44 shrink-0"
          icon={Clock}
          label={t('payments:kpi.awaiting')}
          value={f.currencyCompact(totals.awaiting.amount)}
          sparkline={monthly.map((month) => month.awaiting)}
          seriesIndex={1}
        />
        <StatCard
          className="w-44 shrink-0"
          icon={AlertCircle}
          label={t('payments:kpi.overdue')}
          value={f.currencyCompact(totals.overdue.amount)}
          sparkline={monthly.map((month) => month.overdue)}
          seriesIndex={3}
        />
      </div>

      <Input
        icon={Search}
        placeholder={t('payments:searchPlaceholder')}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      <div className="scroll-x -mx-4 flex gap-2 px-4">
        {STATUS_CHIPS.map((key) => (
          <Chip
            key={key}
            selected={status === key}
            onClick={() => setStatus(key)}
            count={
              key === 'all'
                ? detailed.length
                : detailed.filter((invoice) => invoice.status === key).length
            }
          >
            {key === 'all' ? t('payments:all') : t(`common:status.${key}`)}
          </Chip>
        ))}
      </div>

      <p className="num -mb-1 text-body-sm text-muted">
        {t('payments:count', { count: visible.length })}
      </p>

      {visible.length === 0 ? (
        <EmptyState title={t('payments:empty')} description={t('payments:emptyHint')} />
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.slice(0, 30).map((invoice) => (
            <li key={invoice.id}>
              <button
                type="button"
                onClick={() => setSelected(invoice)}
                className="block w-full rounded-md border border-border bg-surface p-3 text-left hover:bg-gold-50"
              >
                {/* Nominal duduk di baris atas, bukan kolom kanan: kolom kanan
                    menyisakan lebar terlalu sempit sehingga baris tarif dan
                    jatuh tempo terpotong di layar 375px. */}
                <span className="flex flex-wrap items-center gap-1.5">
                  <span className="num text-caption uppercase text-muted">{invoice.code}</span>
                  <Badge status={invoice.status} />
                  <span className="num ml-auto text-h3 text-ink">
                    {f.currency(invoice.amount)}
                  </span>
                </span>

                <span className="mt-1.5 block truncate text-body text-ink">
                  {invoice.client?.name}
                </span>
                <span className="block truncate text-body-sm text-muted">
                  {invoice.unit?.name}
                </span>
                <span className="num mt-1 block text-caption text-muted">
                  {t('payments:row.rate', {
                    rate: f.currency(invoice.ratePerDay),
                    days: invoice.days,
                  })}
                  {' · '}
                  {t('payments:row.due', { date: f.date(invoice.dueDate, 'short') })}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Fab
        label={t('payments:createInvoice')}
        onClick={() => toast.show(t('payments:createInvoice'), 'attention')}
      />

      <InvoiceDetailSheet invoice={selected} onClose={() => setSelected(null)} />
    </>
  );
}

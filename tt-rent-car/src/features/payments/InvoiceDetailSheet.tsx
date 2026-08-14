import { Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge, Button, Sheet, useToast } from '@/components/ui';
import { useFormat } from '@/lib/format';
import type { Client, Invoice, Unit } from '@/types';

export interface InvoiceDetailed extends Invoice {
  client: Client | undefined;
  unit: Unit | undefined;
  bookingCode: string | undefined;
}

export interface InvoiceDetailSheetProps {
  invoice: InvoiceDetailed | null;
  onClose: () => void;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border py-2.5 last:border-0">
      <dt className="shrink-0 text-body-sm text-muted">{label}</dt>
      <dd className="num min-w-0 flex-1 truncate text-right text-body-sm text-ink">{value}</dd>
    </div>
  );
}

export function InvoiceDetailSheet({ invoice, onClose }: InvoiceDetailSheetProps) {
  const { t } = useTranslation(['payments', 'common']);
  const f = useFormat();
  const toast = useToast();

  if (!invoice) return null;

  return (
    <Sheet
      open
      onClose={onClose}
      title={t('payments:detail.title')}
      snapPoints={[58, 85]}
      footer={
        <Button
          fullWidth
          icon={Download}
          variant="secondary"
          onClick={() => toast.show(t('payments:detail.downloadStub'), 'attention')}
        >
          {t('payments:detail.download')}
        </Button>
      }
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="num text-caption uppercase text-muted">{invoice.code}</span>
        <Badge status={invoice.status} />
      </div>

      <p className="num mt-2 text-display text-maroon-700">{f.currency(invoice.amount)}</p>

      <dl className="mt-3">
        <Field label={t('payments:detail.client')} value={invoice.client?.name ?? '—'} />
        <Field label={t('payments:detail.unit')} value={invoice.unit?.name ?? '—'} />
        <Field label={t('payments:detail.rate')} value={f.currency(invoice.ratePerDay)} />
        <Field
          label={t('payments:detail.duration')}
          value={t('payments:detail.days', { count: invoice.days })}
        />
        <Field label={t('payments:detail.due')} value={f.date(invoice.dueDate)} />
        <Field label={t('payments:detail.booking')} value={invoice.bookingCode ?? '—'} />
      </dl>
    </Sheet>
  );
}

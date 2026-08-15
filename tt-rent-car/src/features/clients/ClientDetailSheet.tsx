import { useMemo, useState } from 'react';
import { FileText, Pencil, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar, Badge, Button, Sheet, useToast } from '@/components/ui';
import { repo, useBookingsDetailed } from '@/data/repo';
import { useFormat } from '@/lib/format';
import type { Client } from '@/types';

export interface ClientDetailSheetProps {
  client: Client | null;
  onClose: () => void;
  onEdit: (client: Client) => void;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border py-2.5 last:border-0">
      <dt className="shrink-0 text-body-sm text-muted">{label}</dt>
      <dd className="min-w-0 flex-1 text-right text-body-sm text-ink">{value}</dd>
    </div>
  );
}

export function ClientDetailSheet({ client, onClose, onEdit }: ClientDetailSheetProps) {
  const { t } = useTranslation(['clients', 'common']);
  const f = useFormat();
  const toast = useToast();
  const bookings = useBookingsDetailed();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const history = useMemo(
    () => bookings.filter((booking) => booking.clientId === client?.id),
    [bookings, client?.id],
  );

  if (!client) return null;

  return (
    <>
      <Sheet
        open={!confirmOpen}
        onClose={onClose}
        title={t('clients:detail.title')}
        snapPoints={[70, 92]}
        footer={
          <div className="flex gap-3">
            <Button
              variant="danger"
              fullWidth
              icon={Trash2}
              onClick={() => setConfirmOpen(true)}
            >
              {t('common:action.delete')}
            </Button>
            <Button fullWidth icon={Pencil} onClick={() => onEdit(client)}>
              {t('common:action.edit')}
            </Button>
          </div>
        }
      >
        <div className="flex items-center gap-3">
          <Avatar name={client.name} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-h2 text-ink">{client.name}</p>
            <p className="num truncate text-body-sm text-muted">
              {t('clients:points', { count: client.points })}
            </p>
          </div>
        </div>

        <dl className="mt-4">
          <Field label={t('clients:detail.email')} value={client.email} />
          <Field label={t('clients:detail.phone')} value={client.phone} />
          <Field label={t('clients:detail.address')} value={client.address} />
        </dl>

        <section className="mt-4">
          <h3 className="mb-2 text-caption uppercase text-muted">
            {t('clients:detail.documents')}
          </h3>
          {client.documents.length === 0 ? (
            <p className="text-body-sm text-muted">—</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {client.documents.map((document) => (
                <li
                  key={document.id}
                  className="flex items-center gap-2.5 rounded-md border border-border bg-slate-50 px-2.5 py-2"
                >
                  {document.photo ? (
                    <img
                      src={document.photo}
                      alt={t('clients:form.photoOf', {
                        type: t(`common:document.${document.type}`),
                      })}
                      className="h-12 w-16 shrink-0 rounded-sm border border-border object-cover"
                    />
                  ) : (
                    <FileText size={15} className="shrink-0 text-muted" aria-hidden="true" />
                  )}
                  <span className="shrink-0 text-body-sm text-muted">
                    {t(`common:document.${document.type}`)}
                  </span>
                  <span className="num min-w-0 flex-1 truncate text-right text-body-sm text-ink">
                    {document.number}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-4">
          <h3 className="mb-2 flex items-baseline justify-between gap-2 text-caption uppercase text-muted">
            {t('clients:detail.history')}
            <span className="num normal-case">
              {t('clients:detail.historyCount', { count: history.length })}
            </span>
          </h3>

          {history.length === 0 ? (
            <p className="text-body-sm text-muted">{t('clients:detail.historyEmpty')}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {history.slice(0, 8).map((booking) => (
                <li
                  key={booking.id}
                  className="flex items-start gap-2 rounded-md border border-border bg-surface p-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body-sm text-ink">{booking.unit?.name}</p>
                    <p className="num truncate text-caption text-muted">
                      {f.dateRange(booking.startDate, booking.endDate)} ·{' '}
                      {f.currency(booking.amount)}
                    </p>
                  </div>
                  <Badge status={booking.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </Sheet>

      <Sheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t('clients:deleteConfirm.title')}
        snapPoints={[40]}
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" fullWidth onClick={() => setConfirmOpen(false)}>
              {t('common:action.cancel')}
            </Button>
            <Button
              variant="danger"
              fullWidth
              icon={Trash2}
              onClick={() => {
                repo.clients.remove(client.id);
                toast.show(t('clients:form.deleted', { name: client.name }), 'critical');
                setConfirmOpen(false);
                onClose();
              }}
            >
              {t('common:action.delete')}
            </Button>
          </div>
        }
      >
        <p className="text-body text-ink">{client.name}</p>
        <p className="mt-1 text-body-sm text-muted">{t('clients:deleteConfirm.warning')}</p>
      </Sheet>
    </>
  );
}

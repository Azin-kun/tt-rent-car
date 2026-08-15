import { useMemo, useState } from 'react';
import { Search, UserPlus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar, Button, IconButton, Input } from '@/components/ui';
import { repo } from '@/data/repo';
import { cn } from '@/lib/cn';

/** Batas hasil yang ditampilkan — daftar panjang di dalam sheet malah menyulitkan. */
const MAX_RESULTS = 6;

export interface ClientSearchFieldProps {
  value: string;
  onChange: (clientId: string) => void;
  onAddNew: () => void;
  error?: string;
}

export function ClientSearchField({ value, onChange, onAddNew, error }: ClientSearchFieldProps) {
  const { t } = useTranslation(['bookings', 'common']);
  const clients = repo.clients.useAll();
  const [query, setQuery] = useState('');

  const selected = clients.find((client) => client.id === value);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return clients
      .filter(
        (client) =>
          client.name.toLowerCase().includes(needle) ||
          client.email.toLowerCase().includes(needle) ||
          client.phone.toLowerCase().includes(needle),
      )
      .slice(0, MAX_RESULTS);
  }, [clients, query]);

  const searching = query.trim().length > 0;

  if (selected) {
    return (
      <div>
        <p className="mb-1.5 text-body-sm font-medium text-ink">{t('bookings:form.client')}</p>
        <div className="flex items-center gap-3 rounded-md border border-maroon-200 bg-maroon-50 p-2.5">
          <Avatar name={selected.name} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-body text-ink">{selected.name}</p>
            <p className="num truncate text-body-sm text-muted">{selected.phone}</p>
          </div>
          <IconButton
            icon={X}
            variant="ghost"
            label={t('bookings:form.changeClient')}
            onClick={() => {
              onChange('');
              setQuery('');
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Input
        icon={Search}
        label={t('bookings:form.client')}
        placeholder={t('bookings:form.searchClient')}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        error={error}
      />

      {searching && (
        <div className="mt-2 overflow-hidden rounded-md border border-border">
          {results.length > 0 ? (
            <ul className="max-h-56 overflow-y-auto">
              {results.map((client, index) => (
                <li key={client.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(client.id);
                      setQuery('');
                    }}
                    className={cn(
                      'flex w-full items-center gap-2.5 bg-surface p-2.5 text-left hover:bg-gold-50',
                      index > 0 && 'border-t border-border',
                    )}
                  >
                    <Avatar name={client.name} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-body-sm text-ink">{client.name}</span>
                      <span className="block truncate text-caption text-muted">
                        {client.email}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            /* Klien belum terdaftar — tawarkan pendaftaran di tempat, bukan buntu. */
            <div className="bg-surface p-3 text-center">
              <p className="text-body-sm text-ink">{t('bookings:form.clientNotFound')}</p>
              <p className="mt-0.5 text-caption text-muted">
                {t('bookings:form.clientNotFoundHint')}
              </p>
              <Button
                className="mt-2.5"
                size="sm"
                variant="secondary"
                icon={UserPlus}
                onClick={onAddNew}
              >
                {t('bookings:form.addNewClient')}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

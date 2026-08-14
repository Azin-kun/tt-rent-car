import { useMemo, useState } from 'react';
import { ChevronRight, FileText, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar, EmptyState, Input } from '@/components/ui';
import { Fab } from '@/components/layout/Fab';
import { repo } from '@/data/repo';
import type { Client } from '@/types';
import { ClientDetailSheet } from './ClientDetailSheet';
import { ClientFormSheet } from './ClientFormSheet';

export function ClientsPage() {
  const { t } = useTranslation(['clients', 'common']);
  const clients = repo.clients.useAll();

  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Client | null>(null);
  const [editing, setEditing] = useState<Client | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = needle
      ? clients.filter(
          (client) =>
            client.name.toLowerCase().includes(needle) ||
            client.email.toLowerCase().includes(needle) ||
            client.phone.toLowerCase().includes(needle),
        )
      : clients;

    return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  }, [clients, query]);

  const openForm = (client: Client | null) => {
    setEditing(client);
    setSelected(null);
    setFormOpen(true);
  };

  return (
    <>
      <Input
        icon={Search}
        placeholder={t('clients:searchPlaceholder')}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      <p className="num -mb-1 text-body-sm text-muted">
        {t('clients:count', { count: visible.length })}
      </p>

      {visible.length === 0 ? (
        <EmptyState title={t('clients:empty')} description={t('clients:emptyHint')} />
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((client) => (
            <li key={client.id}>
              <button
                type="button"
                onClick={() => setSelected(client)}
                className="flex w-full items-center gap-3 rounded-md border border-border bg-surface p-3 text-left hover:bg-gold-50"
              >
                <Avatar name={client.name} size="md" />

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body text-ink">{client.name}</span>
                  <span className="block truncate text-body-sm text-muted">{client.email}</span>
                  <span className="num mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-gold-100 px-2 py-0.5 text-caption text-gold-900">
                      {t('clients:points', { count: client.points })}
                    </span>
                    {client.documents.map((document) => (
                      <span
                        key={document.id}
                        className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-caption text-slate-700"
                      >
                        <FileText size={11} aria-hidden="true" />
                        {t(`common:document.${document.type}`)}
                      </span>
                    ))}
                  </span>
                </span>

                <ChevronRight size={17} className="shrink-0 text-muted" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Fab label={t('clients:addClient')} onClick={() => openForm(null)} />

      <ClientDetailSheet
        client={selected}
        onClose={() => setSelected(null)}
        onEdit={openForm}
      />
      <ClientFormSheet
        open={formOpen}
        client={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
      />
    </>
  );
}

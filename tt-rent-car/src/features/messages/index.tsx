import { useMemo, useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Avatar, EmptyState, Input } from '@/components/ui';
import { repo } from '@/data/repo';
import { useFormat } from '@/lib/format';

export { ChatPage } from './ChatPage';

export function MessagesPage() {
  const { t } = useTranslation(['messages', 'common']);
  const f = useFormat();
  const navigate = useNavigate();

  const conversations = repo.conversations.useAll();
  const clients = repo.clients.useAll();
  const [query, setQuery] = useState('');

  const clientById = useMemo(
    () => new Map(clients.map((client) => [client.id, client])),
    [clients],
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = needle
      ? conversations.filter(
          (conversation) =>
            (clientById.get(conversation.clientId)?.name.toLowerCase().includes(needle) ??
              false) || conversation.preview.toLowerCase().includes(needle),
        )
      : conversations;

    return [...filtered].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [conversations, clientById, query]);

  return (
    <>
      <Input
        icon={Search}
        placeholder={t('messages:searchPlaceholder')}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />

      <p className="num -mb-1 text-body-sm text-muted">
        {t('messages:count', { count: visible.length })}
      </p>

      {visible.length === 0 ? (
        <EmptyState title={t('messages:empty')} description={t('messages:emptyHint')} />
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((conversation) => {
            const client = clientById.get(conversation.clientId);
            return (
              <li key={conversation.id}>
                <button
                  type="button"
                  onClick={() => void navigate(`/messages/${conversation.id}`)}
                  className="flex w-full items-center gap-3 rounded-md border border-border bg-surface p-3 text-left hover:bg-gold-50"
                >
                  <Avatar name={client?.name ?? '—'} size="md" />

                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-body text-ink">{client?.name}</span>
                      <span className="num shrink-0 text-caption text-muted">
                        {f.relative(conversation.timestamp)}
                      </span>
                    </span>
                    <span className="mt-0.5 flex items-center gap-2">
                      <span className="min-w-0 flex-1 truncate text-body-sm text-muted">
                        {conversation.preview}
                      </span>
                      {conversation.unread > 0 && (
                        <span
                          className="num inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-maroon-700 px-1.5 py-0.5 text-caption font-medium text-white"
                          aria-label={t('messages:unread', { count: conversation.unread })}
                        >
                          {conversation.unread}
                        </span>
                      )}
                    </span>
                  </span>

                  <ChevronRight size={17} className="shrink-0 text-muted" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

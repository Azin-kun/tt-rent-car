import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Avatar, EmptyState, IconButton, Input } from '@/components/ui';
import { repo } from '@/data/repo';
import { useFormat } from '@/lib/format';
import { cn } from '@/lib/cn';

export function ChatPage() {
  const { id } = useParams();
  const { t } = useTranslation(['messages', 'common']);
  const f = useFormat();

  const conversation = repo.conversations.useById(id);
  const allMessages = repo.chatMessages.useAll();
  const clients = repo.clients.useAll();
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  const thread = useMemo(
    () =>
      allMessages
        .filter((message) => message.conversationId === id)
        .sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
    [allMessages, id],
  );

  const client = clients.find((entry) => entry.id === conversation?.clientId);

  // Membuka percakapan berarti sudah dibaca.
  useEffect(() => {
    if (conversation && conversation.unread > 0) {
      repo.conversations.update(conversation.id, { unread: 0 });
    }
  }, [conversation]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [thread.length]);

  if (!conversation) return <EmptyState title={t('messages:chat.notFound')} description="" />;

  const send = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;

    repo.chatMessages.add({
      id: `msg-${Date.now()}`,
      conversationId: conversation.id,
      from: 'admin',
      text,
      timestamp: new Date().toISOString(),
    });
    repo.conversations.update(conversation.id, {
      preview: text,
      timestamp: new Date().toISOString(),
    });
    setDraft('');
  };

  return (
    <>
      <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3">
        <Avatar name={client?.name ?? '—'} size="md" />
        <div className="min-w-0">
          <p className="truncate text-h3 text-ink">{client?.name}</p>
          <p className="num truncate text-body-sm text-muted">{client?.phone}</p>
        </div>
      </div>

      {thread.length === 0 ? (
        <EmptyState title={t('messages:chat.empty')} description="" />
      ) : (
        <ul className="flex flex-col gap-2">
          {thread.map((message) => {
            const mine = message.from === 'admin';
            return (
              <li key={message.id} className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
                <div
                  className={cn(
                    'max-w-[78%] rounded-lg px-3 py-2',
                    mine
                      ? 'rounded-br-sm bg-maroon-700 text-white'
                      : 'rounded-bl-sm border border-border bg-slate-50 text-ink',
                  )}
                >
                  <p className="text-body-sm">{message.text}</p>
                  <p
                    className={cn(
                      'num mt-0.5 text-caption',
                      mine ? 'text-gold-200' : 'text-muted',
                    )}
                  >
                    {f.date(message.timestamp, 'time')}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <div ref={endRef} />

      <form onSubmit={send} className="flex items-center gap-2">
        <Input
          placeholder={t('messages:chat.placeholder')}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <IconButton
          icon={Send}
          variant="primary"
          label={t('messages:chat.send')}
          type="submit"
          disabled={draft.trim().length === 0}
        />
      </form>
    </>
  );
}

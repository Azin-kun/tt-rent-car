import { useState } from 'react';
import { Bell, Coins, Database, Languages, LogOut, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, Card, CardBody, CardHeader, Sheet, Tabs, useToast } from '@/components/ui';
import { repo } from '@/data/repo';
import { useAuthStore } from '@/data/store/auth';
import { usePrefsStore } from '@/data/store/prefs';
import { SUPPORTED_LANGUAGES, type Language } from '@/i18n';
import { cn } from '@/lib/cn';

const APP_VERSION = '0.1.0';

function RowIcon({ icon: Icon }: { icon: typeof Bell }) {
  return (
    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-gold-100 text-gold-900">
      <Icon size={18} aria-hidden="true" />
    </span>
  );
}

export function SettingsPage() {
  const { t, i18n } = useTranslation(['settings', 'common']);
  const toast = useToast();
  const logout = useAuthStore((state) => state.logout);
  const notifications = usePrefsStore((state) => state.notifications);
  const setNotifications = usePrefsStore((state) => state.setNotifications);

  const [confirmReset, setConfirmReset] = useState(false);
  const active = (i18n.resolvedLanguage ?? 'id') as Language;

  return (
    <>
      <Card>
        <CardHeader
          title={t('settings:language.title')}
          subtitle={t('settings:language.subtitle')}
        />
        <CardBody className="flex items-center gap-3 pt-3">
          <RowIcon icon={Languages} />
          <Tabs
            className="flex-1"
            label={t('settings:language.title')}
            value={active}
            onChange={(lng) => void i18n.changeLanguage(lng)}
            items={SUPPORTED_LANGUAGES.map((lng) => ({
              value: lng,
              label: t(`common:lang.${lng}`),
            }))}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title={t('settings:currency.title')}
          subtitle={t('settings:currency.subtitle')}
        />
        <CardBody className="flex items-center gap-3 pt-3">
          <RowIcon icon={Coins} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-body text-ink">{t('settings:currency.value')}</p>
            <p className="truncate text-body-sm text-muted">{t('settings:currency.hint')}</p>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title={t('settings:notifications.title')}
          subtitle={t('settings:notifications.subtitle')}
        />
        <CardBody className="flex items-center gap-3 pt-3">
          <RowIcon icon={Bell} />
          <span className="min-w-0 flex-1 text-body text-ink">
            {t('settings:notifications.toggle')}
          </span>

          {/* Sakelar dibangun dari button ber-role switch: tidak ada komponen
              Switch di design system, dan satu pemakaian belum layak jadi komponen. */}
          <button
            type="button"
            role="switch"
            aria-checked={notifications}
            aria-label={t('settings:notifications.toggle')}
            onClick={() => {
              setNotifications(!notifications);
              toast.show(
                notifications
                  ? t('settings:notifications.off')
                  : t('settings:notifications.on'),
                notifications ? 'neutral' : 'positive',
              );
            }}
            className={cn(
              'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors',
              "after:absolute after:inset-x-0 after:-inset-y-2.5 after:content-['']",
              notifications ? 'bg-maroon-700' : 'bg-slate-300',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'size-5 rounded-full bg-white shadow-sm transition-transform',
                notifications ? 'translate-x-6' : 'translate-x-1',
              )}
            />
          </button>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title={t('settings:data.title')} subtitle={t('settings:data.subtitle')} />
        <CardBody className="flex items-center gap-3 pt-3">
          <RowIcon icon={Database} />
          <Button
            className="flex-1"
            variant="danger"
            icon={RotateCcw}
            onClick={() => setConfirmReset(true)}
          >
            {t('settings:data.reset')}
          </Button>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title={t('settings:about.title')} />
        <CardBody className="flex items-baseline justify-between gap-3 pt-3">
          <span className="text-body text-ink">{t('settings:about.product')}</span>
          <span className="num text-body-sm text-muted">
            {t('settings:about.version')} {APP_VERSION}
          </span>
        </CardBody>
      </Card>

      <Button variant="secondary" fullWidth icon={LogOut} onClick={logout}>
        {t('common:action.logout')}
      </Button>

      <Sheet
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title={t('settings:data.confirmTitle')}
        snapPoints={[42]}
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" fullWidth onClick={() => setConfirmReset(false)}>
              {t('common:action.cancel')}
            </Button>
            <Button
              variant="danger"
              fullWidth
              icon={RotateCcw}
              onClick={() => {
                repo.resetAll();
                setConfirmReset(false);
                toast.show(t('settings:data.done'), 'critical');
              }}
            >
              {t('settings:data.reset')}
            </Button>
          </div>
        }
      >
        <p className="text-body text-ink-soft">{t('settings:data.confirmBody')}</p>
      </Sheet>
    </>
  );
}

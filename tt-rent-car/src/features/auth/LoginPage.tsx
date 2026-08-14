import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, LogIn, Mail } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router';
import { Button, Input, useToast } from '@/components/ui';
import { DEMO_CREDENTIALS, DEMO_USER_NAME, useAuthStore } from '@/data/store/auth';

export function LoginPage() {
  const { t } = useTranslation(['auth', 'common']);
  const navigate = useNavigate();
  const toast = useToast();

  const user = useAuthStore((state) => state.user);
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (!email.trim() || !password) {
      setError(t('auth:required'));
      return;
    }

    if (!login(email, password)) {
      setError(t('auth:invalid'));
      return;
    }

    setError('');
    toast.show(t('auth:welcome', { name: DEMO_USER_NAME }));
    void navigate('/', { replace: true });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h1 className="text-h1 text-ink">{t('auth:title')}</h1>
      <p className="mt-1 text-body-sm text-muted">{t('auth:subtitle')}</p>

      <div className="mt-5 flex flex-col gap-4">
        <Input
          label={t('auth:email')}
          type="email"
          inputMode="email"
          autoComplete="username"
          icon={Mail}
          placeholder={t('auth:emailPlaceholder')}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={error || undefined}
        />

        <div className="relative">
          <Input
            label={t('auth:password')}
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder={t('auth:passwordPlaceholder')}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="pr-12"
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            aria-label={showPassword ? t('auth:hidePassword') : t('auth:showPassword')}
            className="tap absolute bottom-0 right-0 inline-flex items-center justify-center rounded-md text-muted hover:text-ink"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <Button type="submit" fullWidth icon={LogIn}>
          {t('auth:submit')}
        </Button>
      </div>

      <div className="mt-6 rounded-md border border-gold-200 bg-gold-50 p-3">
        <p className="text-caption uppercase text-gold-900">{t('auth:demoTitle')}</p>
        <p className="mt-1 text-body-sm text-ink-soft">{t('auth:demoHint')}</p>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-body-sm">
          <dt className="text-muted">{t('auth:email')}</dt>
          <dd className="num text-ink">{DEMO_CREDENTIALS.email}</dd>
          <dt className="text-muted">{t('auth:password')}</dt>
          <dd className="num text-ink">{DEMO_CREDENTIALS.password}</dd>
        </dl>
      </div>
    </form>
  );
}

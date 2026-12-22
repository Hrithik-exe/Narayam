import { useState, FormEvent, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { text, type Language } from '../i18n';
import { Button, Input, Card, Loading } from '../components/FormComponents';
import { ErrorDisplay } from '../components/ErrorDisplay';

function getLanguage(): Language {
  try {
    return (localStorage.getItem('language') as Language) || 'ml';
  } catch {
    return 'ml';
  }
}

export function Unlock() {
  const { unlock, lockMinutes } = useAuth();
  const lang = getLanguage();
  const t = text[lang];

  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const input = document.getElementById('unlock-password') as HTMLInputElement;
    input?.focus();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await unlock(password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unlock failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page unlock-page">
      <Card title={t.unlockTitle} className="unlock-card">
        <p className="unlock-desc">{t.unlockDesc}</p>
        <ErrorDisplay error={error} />
        <form onSubmit={handleSubmit} noValidate>
          <Input
            id="unlock-password"
            type="password"
            label={t.password}
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            autoFocus
          />
          <Button type="submit" variant="primary" className="btn-full" loading={loading}>
            {loading ? <Loading message={t.checking} /> : t.unlockButton}
          </Button>
        </form>
      </Card>
    </div>
  );
}
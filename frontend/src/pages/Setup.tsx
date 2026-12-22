import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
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

export function Setup() {
  const { setup, isSetupNeeded } = useAuth();
  const navigate = useNavigate();
  const lang = getLanguage();
  const t = text[lang];

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError(t.validationError);
      return;
    }
    if (password.length < 8) {
      setError(t.password);
      return;
    }

    setLoading(true);
    try {
      await setup(username, password);
      navigate('/counter');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Setup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page setup-page">
      <Card title={t.setupTitle} className="setup-card">
        <p className="setup-desc">{t.setupDesc}</p>
        <ErrorDisplay error={error} />
        <form onSubmit={handleSubmit} noValidate>
          <Input
            id="username"
            label={t.username}
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
            autoComplete="username"
            autoFocus
          />
          <Input
            id="password"
            type="password"
            label={t.password}
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            autoComplete="new-password"
            minLength={8}
          />
          <Input
            id="confirmPassword"
            type="password"
            label={t.confirmPassword}
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
          <Button type="submit" variant="primary" className="btn-full" loading={loading}>
            {loading ? <Loading message={t.saving} /> : t.createAdmin}
          </Button>
        </form>
      </Card>
    </div>
  );
}
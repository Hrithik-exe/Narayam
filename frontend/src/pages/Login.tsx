import { useState, FormEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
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

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const lang = getLanguage();
  const t = text[lang];

  const from = (location.state as { from?: string })?.from || '/counter';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(username, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page login-page">
      <Card title={t.loginTitle} className="login-card">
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
            autoComplete="current-password"
          />
          <Button type="submit" variant="primary" className="btn-full" loading={loading}>
            {loading ? <Loading message={t.checking} /> : t.loginButton}
          </Button>
        </form>
      </Card>
    </div>
  );
}
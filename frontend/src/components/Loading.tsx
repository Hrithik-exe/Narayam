import { text, type Language } from '../i18n';

function getLanguage(): Language {
  try {
    return (localStorage.getItem('language') as Language) || 'ml';
  } catch {
    return 'ml';
  }
}

export function Loading({ message }: { message?: string } = {}) {
  const lang = getLanguage();
  const t = text[lang];

  return (
    <div className="loading" role="status" aria-live="polite">
      <div className="spinner"></div>
      <p>{message || t.loading}</p>
    </div>
  );
}

export function LoadingInline({ message }: { message?: string } = {}) {
  const lang = getLanguage();
  const t = text[lang];

  return (
    <span className="loading-inline" role="status" aria-live="polite">
      <span className="spinner-small"></span>
      <span>{message || t.loading}</span>
    </span>
  );
}
import { text, type Language } from '../i18n';
import { api, errorMessages } from '../api/client';

interface ErrorDisplayProps {
  error: unknown;
  onRetry?: () => void;
  retryLabel?: string;
}

function isApiError(err: unknown): err is { response?: { data?: { code: string; fields?: Record<string, string> } } } {
  return typeof err === 'object' && err !== null && 'response' in err;
}

function getErrorCode(err: unknown): string {
  if (isApiError(err)) {
    return err.response?.data?.code || 'UNKNOWN_ERROR';
  }
  return 'NETWORK_ERROR';
}

function getErrorFields(err: unknown): Record<string, string> | undefined {
  if (isApiError(err)) {
    return err.response?.data?.fields;
  }
  return undefined;
}

function getLanguage(): Language {
  try {
    return (localStorage.getItem('language') as Language) || 'ml';
  } catch {
    return 'ml';
  }
}

export function ErrorDisplay({ error, onRetry, retryLabel }: ErrorDisplayProps) {
  const lang = getLanguage();
  const t = text[lang];

  const errorCode = getErrorCode(error);
  const fields = getErrorFields(error);
  const errorMsg = errorMessages[errorCode]?.[lang] || errorMessages.UNKNOWN_ERROR[lang];

  return (
    <div className="error-display" role="alert">
      <div className="error-icon">⚠️</div>
      <div className="error-code">{errorCode}</div>
      <div className="error-message">{errorMsg}</div>
      {fields && Object.keys(fields).length > 0 && (
        <div className="error-fields">
          {Object.entries(fields).map(([field, code]) => (
            <div key={field} className="error-field">
              <span className="field-name">{field}</span>
              <span className="field-code">{code}</span>
            </div>
          ))}
        </div>
      )}
      {onRetry && (
        <button className="btn-primary" onClick={onRetry}>
          {retryLabel || t.retry}
        </button>
      )}
    </div>
  );
}
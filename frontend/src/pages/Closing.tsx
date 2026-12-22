import { useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { useClosing, useCloseDay } from '../hooks/useApi';
import { text, type Language } from '../i18n';
import { formatPaise, formatDate } from '../types';
import {
  Button, Input, Card, CardHeader, CardBody, Badge, Table, THead, TBody, TR, TH, TD,
  Loading
} from '../components/FormComponents';
import { ErrorDisplay } from '../components/ErrorDisplay';

function getLanguage(): Language {
  try {
    return (localStorage.getItem('language') as Language) || 'ml';
  } catch {
    return 'ml';
  }
}

export function Closing() {
  const { isAuthenticated, role } = useAuth();
  const lang = getLanguage();
  const t = text[lang];

  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const { data, isLoading, error: closingError, refetch } = useClosing(date);
  const closeDay = useCloseDay();
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccess(false);
    try {
      await closeDay.mutateAsync(date);
      setSuccess(true);
      refetch();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to close day');
    }
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDate(e.target.value);
    setFormError(null);
    setSuccess(false);
    refetch();
  };

  if (!isAuthenticated || role !== 'ADMIN') {
    return <div className="page">Access denied</div>;
  }

  return (
    <div className="page closing-page">
      <div className="page-header">
        <h1>{t.closingTitle}</h1>
      </div>

      <Card>
        <CardHeader>
          <h2>{t.closingDate}</h2>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit} noValidate>
            <Input
              id="closing-date"
              type="date"
              value={date}
              onChange={handleDateChange}
              required
            />
            <ErrorDisplay error={formError} />
            {success && <div className="success-message">{t.dayClosed}</div>}
            {data?.closed && <div className="already-closed">{t.alreadyClosed}</div>}
            <Button
              type="submit"
              variant="primary"
              disabled={closeDay.isPending || data?.closed}
              loading={closeDay.isPending}
            >
              {closeDay.isPending ? <Loading /> : t.closeDay}
            </Button>
          </form>
        </CardBody>
      </Card>

      {data && !isLoading && (
        <Card>
          <CardHeader>
            <h2>{t.closingTitle} - {formatDate(date, lang)}</h2>
          </CardHeader>
          <CardBody>
            <div className="summary-grid">
              <div className="summary-item">
                <span className="summary-label">{t.cashTotal}</span>
                <span className="summary-value">{formatPaise(data.cashPaise, lang)}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">{t.upiTotal}</span>
                <span className="summary-value">{formatPaise(data.upiPaise, lang)}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">{t.donationTotal}</span>
                <span className="summary-value">{formatPaise(data.donationPaise, lang)}</span>
              </div>
              <div className="summary-item total">
                <span className="summary-label">{t.totalCollection}</span>
                <span className="summary-value">{formatPaise(data.cashPaise + data.upiPaise + data.donationPaise, lang)}</span>
              </div>
            </div>

            {data.cancelled && data.cancelled.length > 0 && (
              <div className="cancelled-section">
                <h3>{t.cancelledReceipts}</h3>
                <Table>
                  <THead>
                    <TR>
                      <TH>{t.receiptNumber}</TH>
                      <TH>{t.receiptType}</TH>
                      <TH>{t.receiptTotal}</TH>
                      <TH>{t.receiptCancelReason}</TH>
                    </TR>
                  </THead>
                  <TBody>
                    {data.cancelled.map((c: any) => (
                      <TR key={c.number}>
                        <TD>{c.type}-{c.number}</TD>
                        <TD><Badge variant={c.type === 'DONATION' ? 'info' : 'default'}>{c.type}</Badge></TD>
                        <TD>{formatPaise(c.totalPaise, lang)}</TD>
                        <TD>{c.cancelReason}</TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              </div>
            )}
          </CardBody>
        </Card>
      )}
    </div>
  );
}
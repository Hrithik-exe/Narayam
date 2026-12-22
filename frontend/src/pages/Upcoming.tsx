import { useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { useUpcoming, useSendReminder } from '../hooks/useApi';
import { text, type Language } from '../i18n';
import { formatDate, formatPaise } from '../types';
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

export function Upcoming() {
  const { isAuthenticated, role } = useAuth();
  const lang = getLanguage();
  const t = text[lang];

  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const { data, isLoading, error: upcomingError, refetch } = useUpcoming(dateRange.from || undefined, dateRange.to || undefined);
  const sendReminder = useSendReminder();
  const [formError, setFormError] = useState<string | null>(null);

  const handleDateChange = (field: 'from' | 'to', e: React.ChangeEvent<HTMLInputElement>) => {
    setDateRange(prev => ({ ...prev, [field]: e.target.value }));
    setFormError(null);
    refetch();
  };

  const handleReminder = async (itemId: number, channel: 'WHATSAPP' | 'SMS') => {
    try {
      await sendReminder.mutateAsync({ itemId, channel, status: 'OPENED' });
      refetch();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to send reminder');
    }
  };

  if (!isAuthenticated) {
    return <div className="page">Access denied</div>;
  }

  return (
    <div className="page upcoming-page">
      <div className="page-header">
        <h1>{t.upcomingTitle}</h1>
        <div className="date-filters">
          <Input
            id="upcoming-from"
            type="date"
            value={dateRange.from}
            onChange={e => handleDateChange('from', e)}
            placeholder={t.from}
          />
          <Input
            id="upcoming-to"
            type="date"
            value={dateRange.to}
            onChange={e => handleDateChange('to', e)}
            placeholder={t.to}
          />
        </div>
      </div>

      <ErrorDisplay error={upcomingError} onRetry={() => refetch()} />

      {isLoading ? (
        <Loading message={t.loading} />
      ) : data && data.length === 0 ? (
        <Card>
          <CardBody>
            <p className="no-data">{t.noPoojasSelected}</p>
          </CardBody>
        </Card>
      ) : data && (
        <Card>
          <CardBody>
            <Table>
              <THead>
                <TR>
                  <TH>{t.upcomingDate}</TH>
                  <TH>{t.upcomingDevotee}</TH>
                  <TH>{t.upcomingPooja}</TH>
                  <TH>{t.upcomingNakshathra}</TH>
                  <TH>{t.upcomingPhone}</TH>
                  <TH>Actions</TH>
                </TR>
              </THead>
              <TBody>
                {data.map((item: { itemId: number; devoteeName: string; poojaNameMl: string; poojaNameEn: string; poojaDate: string; phone: string; nakshathra: number; reminder: { channel: string; status: string; at: string } | null }) => (
                  <TR key={item.itemId}>
                    <TD>{formatDate(item.poojaDate, lang)}</TD>
                    <TD>{item.devoteeName}</TD>
                    <TD>{lang === 'ml' ? item.poojaNameMl : item.poojaNameEn}</TD>
                    <TD>{t.nakshathras[item.nakshathra - 1]}</TD>
                    <TD>{item.phone || '-'}</TD>
                    <TD>
                      {item.phone && !item.reminder && (
                        <>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleReminder(item.itemId, 'WHATSAPP')}
                            loading={sendReminder.isPending}
                          >
                            {t.sendWhatsApp}
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleReminder(item.itemId, 'SMS')}
                            loading={sendReminder.isPending}
                          >
                            {t.sendSMS}
                          </Button>
                        </>
                      )}
                      {item.reminder && (
                        <Badge variant="success">
                          {item.reminder.status === 'MARKED_SENT' ? t.messageSent : t.messageSent}
                        </Badge>
                      )}
                      {item.phone && item.reminder && item.reminder.status === 'OPENED' && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleReminder(item.itemId, 'SMS')}
                          loading={sendReminder.isPending}
                        >
                          {t.messageSent}
                        </Button>
                      )}
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
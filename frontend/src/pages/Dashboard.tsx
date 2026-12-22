import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useDashboard } from '../hooks/useApi';
import { text, type Language } from '../i18n';
import { formatPaise, formatDate } from '../types';
import { Card, CardHeader, CardBody, Table, THead, TBody, TR, TH, TD, Badge, Loading, Button } from '../components/FormComponents';
import { ErrorDisplay } from '../components/ErrorDisplay';

function getLanguage(): Language {
  try {
    return (localStorage.getItem('language') as Language) || 'ml';
  } catch {
    return 'ml';
  }
}

export function Dashboard() {
  const { isAuthenticated, role } = useAuth();
  const lang = getLanguage();
  const t = text[lang];

  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const { data, isLoading, error, refetch } = useDashboard(dateRange.from || undefined, dateRange.to || undefined);

  const handleDateChange = (field: 'from' | 'to', value: string) => {
    setDateRange(prev => ({ ...prev, [field]: value }));
  };

  const handleRefresh = () => refetch();

  if (!isAuthenticated || role !== 'ADMIN') {
    return <div className="page">Access denied</div>;
  }

  return (
    <div className="page dashboard-page">
      <div className="page-header">
        <h1>{t.navDashboard}</h1>
        <div className="dashboard-controls">
          <input
            type="date"
            value={dateRange.from}
            onChange={e => handleDateChange('from', e.target.value)}
            aria-label={t.from}
          />
          <input
            type="date"
            value={dateRange.to}
            onChange={e => handleDateChange('to', e.target.value)}
            aria-label={t.to}
          />
          <Button variant="secondary" onClick={handleRefresh}>
            {t.refresh || 'Refresh'}
          </Button>
        </div>
      </div>

      <ErrorDisplay error={error} onRetry={handleRefresh} />

      {isLoading ? (
        <Loading message={t.loading} />
      ) : data && (
        <div className="dashboard-grid">
          {/* Summary Cards */}
          <div className="summary-cards">
            <Card>
              <CardHeader><h3>{t.totalCollection}</h3></CardHeader>
              <CardBody>
                <p className="summary-value">
                  {formatPaise(
                    (data.dailyPaise?.reduce((sum, d) => sum + d.totalPaise, 0) || 0), lang)}
                </p>
              </CardBody>
            </Card>
            <Card>
              <CardHeader><h3>{t.cashTotal}</h3></CardHeader>
              <CardBody>
                <p className="summary-value">{formatPaise(data.byPayment?.cashPaise || 0, lang)}</p>
              </CardBody>
            </Card>
            <Card>
              <CardHeader><h3>{t.upiTotal}</h3></CardHeader>
              <CardBody>
                <p className="summary-value">{formatPaise(data.byPayment?.upiPaise || 0, lang)}</p>
              </CardBody>
            </Card>
            <Card>
              <CardHeader><h3>{t.donationTotal}</h3></CardHeader>
              <CardBody>
                <p className="summary-value">{formatPaise(data.donationPaise || 0, lang)}</p>
              </CardBody>
            </Card>
          </div>

          {/* Top Poojas */}
          <Card>
            <CardHeader><h2>{t.topPoojas}</h2></CardHeader>
            <CardBody>
              <Table>
                <THead>
                  <TR>
                    <TH>{t.poojaNameMl}</TH>
                    <TH>{t.poojaNameEn}</TH>
                    <TH>{t.count || 'Count'}</TH>
                    <TH>{t.receiptTotal}</TH>
                  </TR>
                </THead>
                <TBody>
                  {data.topPoojas?.map(p => (
                    <TR key={p.poojaId}>
                      <TD>{p.nameMl}</TD>
                      <TD>{p.nameEn}</TD>
                      <TD>{p.count}</TD>
                      <TD>{formatPaise(p.totalPaise, lang)}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </CardBody>
          </Card>

          {/* Daily Collection */}
          <Card>
            <CardHeader><h2>{t.dailyPaise}</h2></CardHeader>
            <CardBody>
              <Table>
                <THead>
                  <TR>
                    <TH>{t.receiptDate}</TH>
                    <TH>{t.receiptTotal}</TH>
                  </TR>
                </THead>
                <TBody>
                  {data.dailyPaise?.slice(0, 30).map(d => (
                    <TR key={d.date}>
                      <TD>{formatDate(d.date, lang)}</TD>
                      <TD>{formatPaise(d.totalPaise, lang)}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </CardBody>
          </Card>

          {/* Monthly Collection */}
          <Card>
            <CardHeader><h2>{t.monthlyPaise}</h2></CardHeader>
            <CardBody>
              <Table>
                <THead>
                  <TR>
                    <TH>{t.month}</TH>
                    <TH>{t.receiptTotal}</TH>
                  </TR>
                </THead>
                <TBody>
                  {data.monthlyPaise?.map(m => (
                    <TR key={m.month}>
                      <TD>{m.month}</TD>
                      <TD>{formatPaise(m.totalPaise, lang)}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </CardBody>
          </Card>

          {/* Busy Days */}
          <Card>
            <CardHeader><h2>{t.busyDays}</h2></CardHeader>
            <CardBody>
              <Table>
                <THead>
                  <TR>
                    <TH>{t.receiptDate}</TH>
                    <TH>{t.receipts || 'Receipts'}</TH>
                  </TR>
                </THead>
                <TBody>
                  {data.busyDays?.slice(0, 10).map(d => (
                    <TR key={d.date}>
                      <TD>{formatDate(d.date, lang)}</TD>
                      <TD>{d.receipts}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </CardBody>
          </Card>

          {/* Upcoming */}
          <Card>
            <CardHeader><h2>{t.upcoming}</h2></CardHeader>
            <CardBody>
              <Table>
                <THead>
                  <TR>
                    <TH>{t.receiptDate}</TH>
                    <TH>{t.count || 'Count'}</TH>
                  </TR>
                </THead>
                <TBody>
                  {data.upcoming?.slice(0, 10).map(u => (
                    <TR key={u.date}>
                      <TD>{formatDate(u.date, lang)}</TD>
                      <TD>{u.count}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}
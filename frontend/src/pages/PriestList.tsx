import { useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { usePriestList } from '../hooks/useApi';
import { text, type Language } from '../i18n';
import { formatDate } from '../types';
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

export function PriestList() {
  const { isAuthenticated } = useAuth();
  const lang = getLanguage();
  const t = text[lang];

  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const { data, isLoading, error: priestListError, refetch } = usePriestList(date);
  const [formError, setFormError] = useState<string | null>(null);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDate(e.target.value);
    setFormError(null);
    refetch();
  };

  const handlePrint = async () => {
    try {
      // TODO: Implement print
      alert('Print functionality coming soon');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Print failed');
    }
  };

  if (!isAuthenticated) {
    return <div className="page">Access denied</div>;
  }

  return (
    <div className="page priest-list-page">
      <div className="page-header">
        <h1>{t.priestListTitle}</h1>
        <div className="page-actions">
          <Input
            id="priest-list-date"
            type="date"
            value={date}
            onChange={handleDateChange}
            style={{ width: '200px' }}
          />
          <Button variant="secondary" onClick={handlePrint}>
            {t.printPriestList}
          </Button>
        </div>
      </div>

      <ErrorDisplay error={priestListError} onRetry={() => refetch()} />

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
          <CardHeader>
            <h2>{t.priestListTitle} - {formatDate(date, lang)}</h2>
          </CardHeader>
          <CardBody>
            {data.map(group => (
              <div key={group.pooja.id} className="pooja-group">
                <h3>{lang === 'ml' ? group.pooja.nameMl : group.pooja.nameEn}</h3>
                <Table>
                  <THead>
                    <TR>
                      <TH>{t.priestListDevotees}</TH>
                      <TH>{t.priestListNakshathra}</TH>
                    </TR>
                  </THead>
                  <TBody>
                    {group.entries.map((entry: { devoteeName: string; nakshathra: number }, i) => (
                      <TR key={i}>
                        <TD>{entry.devoteeName}</TD>
                        <TD>{t.nakshathras[entry.nakshathra - 1] ?? ''}</TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              </div>
            ))}
          </CardBody>
        </Card>
      )}
    </div>
  );
}
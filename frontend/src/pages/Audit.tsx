import { useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAudit } from '../hooks/useApi';
import { text, type Language } from '../i18n';
import { formatDateTime } from '../types';
import {
  Button, Input, Select, Card, CardHeader, CardBody, Badge, Table, THead, TBody, TR, TH, TD,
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

export function Audit() {
  const { isAuthenticated, role } = useAuth();
  const lang = getLanguage();
  const t = text[lang];

  const [params, setParams] = useState({
    from: '',
    to: '',
    page: 0,
    size: 20,
  });

  const { data, isLoading, error, refetch } = useAudit(params);

  const handleSearch = (newParams: Partial<typeof params>) => {
    setParams(prev => ({ ...prev, ...newParams, page: 0 }));
  };

  const handlePageChange = (page: number) => {
    setParams(prev => ({ ...prev, page }));
  };

  if (!isAuthenticated || role !== 'ADMIN') {
    return <div className="page">Access denied</div>;
  }

  return (
    <div className="page audit-page">
      <div className="page-header">
        <h1>{t.auditTitle}</h1>
      </div>

      <Card>
        <CardHeader>
          <h2>{t.search}</h2>
        </CardHeader>
        <CardBody>
          <div className="search-form">
            <Input
              id="audit-from"
              type="date"
              label={t.from}
              value={params.from}
              onChange={e => handleSearch({ from: e.target.value })}
            />
            <Input
              id="audit-to"
              type="date"
              label={t.to}
              value={params.to}
              onChange={e => handleSearch({ to: e.target.value })}
            />
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          {isLoading ? (
            <Loading message={t.loading} />
          ) : error ? (
            <ErrorDisplay error={error} retryLabel={t.retry} onRetry={() => refetch()} />
          ) : data && data.items.length === 0 ? (
            <p className="no-results">{t.noPoojasSelected}</p>
          ) : data && (
            <>
              <Table>
                <THead>
                  <TR>
                    <TH>{t.auditTime}</TH>
                    <TH>{t.auditUser}</TH>
                    <TH>{t.auditAction}</TH>
                    <TH>{t.auditEntity}</TH>
                    <TH>{t.auditEntityId}</TH>
                    <TH>{t.auditDetail}</TH>
                  </TR>
                </THead>
                <TBody>
                  {data!.items.map((entry: any) => (
                    <TR key={entry.id}>
                      <TD>{formatDateTime(entry.at, lang)}</TD>
                      <TD>{entry.username || '-'}</TD>
                      <TD><Badge variant="info">{entry.action}</Badge></TD>
                      <TD>{entry.entity}</TD>
                      <TD>{entry.entityId || '-'}</TD>
                      <TD>{entry.detail || '-'}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>

              {/* Pagination */}
              {data && data.total > params.size && (
                <div className="pagination">
                  <Button
                    variant="secondary"
                    onClick={() => handlePageChange(params.page - 1)}
                    disabled={params.page === 0}
                  >
                    {t.previous}
                  </Button>
                  <span className="page-info">
                    {t.page} {params.page + 1} {t.of} {Math.ceil(data.total / params.size)}
                  </span>
                  <Button
                    variant="secondary"
                    onClick={() => handlePageChange(params.page + 1)}
                    disabled={(params.page + 1) * params.size >= data.total}
                  >
                    {t.next}
                  </Button>
                </div>
              )}
            </>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
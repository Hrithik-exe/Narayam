import { useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { useBackups, useCreateBackup } from '../hooks/useApi';
import { text, type Language } from '../i18n';
import { formatDateTime } from '../types';
import { formatBytes } from '../types';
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

export function Backup() {
  const { isAuthenticated, role } = useAuth();
  const lang = getLanguage();
  const t = text[lang];

  const { data, isLoading, error: backupsError, refetch } = useBackups();
  const createBackup = useCreateBackup();
  const [formError, setFormError] = useState<string | null>(null);

  const handleCreateBackup = async () => {
    setFormError(null);
    try {
      await createBackup.mutateAsync();
      refetch();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create backup');
    }
  };

  const handleVerify = async (backupId: number) => {
    // TODO: Implement backup verification
    alert('Verify functionality coming soon');
  };

  const handleRestore = async (backupId: number) => {
    if (!window.confirm('Are you sure you want to restore this backup? This will overwrite current data.')) return;
    // TODO: Implement backup restore
    alert('Restore functionality coming soon');
  };

  if (!isAuthenticated || role !== 'ADMIN') {
    return <div className="page">Access denied</div>;
  }

  return (
    <div className="page backup-page">
      <div className="page-header">
        <h1>{t.backupTitle}</h1>
        <Button variant="primary" onClick={handleCreateBackup} loading={createBackup.isPending} disabled={createBackup.isPending}>
          {createBackup.isPending ? <Loading /> : t.createBackup}
        </Button>
      </div>

      <ErrorDisplay error={formError} />

      <Card>
        <CardHeader>
          <h2>{t.backupList}</h2>
        </CardHeader>
        <CardBody>
          {isLoading ? (
            <Loading message={t.loading} />
          ) : formError ? (
            <ErrorDisplay error={backupsError} retryLabel={t.retry} onRetry={() => refetch()} />
          ) : data && data.length === 0 ? (
            <p className="no-data">No backups found. Create your first backup.</p>
          ) : data && (
            <Table>
              <THead>
                <TR>
                  <TH>{t.auditTime}</TH>
                  <TH>{t.backupSize}</TH>
                  <TH>{t.backupVerified}</TH>
                  <TH>Actions</TH>
                </TR>
              </THead>
              <TBody>
                {data!.map((backup: any) => (
                  <TR key={backup.id}>
                    <TD>{formatDateTime(backup.createdAt, lang)}</TD>
                    <TD>{formatBytes(backup.sizeBytes, lang)}</TD>
                    <TD>
                      <Badge variant={backup.verified ? 'success' : 'warning'}>
                        {backup.verified ? t.backupVerified : t.backupNotVerified}
                      </Badge>
                    </TD>
                    <TD>
                      <div className="action-buttons">
                        {!backup.verified && (
                          <Button variant="secondary" size="sm" onClick={() => handleVerify(backup.id)}>
                            {t.verifyBackup}
                          </Button>
                        )}
                        <Button variant="secondary" size="sm" onClick={() => handleRestore(backup.id)}>
                          {t.restoreBackup}
                        </Button>
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
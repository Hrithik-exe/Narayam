import { useState, FormEvent, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { usePoojas, useCreatePooja, useUpdatePooja, useDeletePooja, useApprovePooja } from '../hooks/useApi';
import { text, type Language } from '../i18n';
import { formatPaise, type Pooja } from '../types';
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

export function Poojas() {
  const { role, isAuthenticated } = useAuth();
  const lang = getLanguage();
  const t = text[lang];

  const { data: poojas, isLoading, error: poojasError, refetch } = usePoojas(false);
  const createPooja = useCreatePooja();
  const updatePooja = useUpdatePooja();
  const deletePooja = useDeletePooja();
  const approvePooja = useApprovePooja();

  const [showForm, setShowForm] = useState(false);
  const [editingPooja, setEditingPooja] = useState<Pooja | null>(null);
  const [formData, setFormData] = useState({
    nameMl: '',
    nameEn: '',
    pricePaise: '',
    festival: false,
  });
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (editingPooja) {
      setFormData({
        nameMl: editingPooja.nameMl,
        nameEn: editingPooja.nameEn,
        pricePaise: editingPooja.pricePaise.toString(),
        festival: editingPooja.festival,
      });
    } else {
      setFormData({ nameMl: '', nameEn: '', pricePaise: '', festival: false });
    }
  }, [editingPooja]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const price = parseInt(formData.pricePaise);
    if (isNaN(price) || price <= 0) {
      setFormError(t.price);
      return;
    }

    try {
      if (editingPooja) {
        await updatePooja.mutateAsync({
          id: editingPooja.id,
          data: {
            nameMl: formData.nameMl,
            nameEn: formData.nameEn,
            pricePaise: price,
            festival: formData.festival,
          },
        });
      } else {
        await createPooja.mutateAsync({
          nameMl: formData.nameMl,
          nameEn: formData.nameEn,
          pricePaise: price,
          festival: formData.festival,
        });
      }
      setEditingPooja(null);
      setShowForm(false);
      refetch();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save pooja');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this pooja?')) return;
    try {
      await deletePooja.mutateAsync(id);
      refetch();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to delete pooja');
    }
  };

  const handleApprove = async (id: number) => {
    try {
      await approvePooja.mutateAsync(id);
      refetch();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to approve pooja');
    }
  };

  if (!isAuthenticated) return <div className="page">Access denied</div>;

  return (
    <div className="page poojas-page">
      <div className="page-header">
        <h1>{t.navPoojas}</h1>
        {role === 'ADMIN' && (
          <Button variant="primary" onClick={() => { setEditingPooja(null); setShowForm(true); }}>
            + {t.createPooja}
          </Button>
        )}
      </div>

      <ErrorDisplay error={formError} />

      {/* Pooja Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <h2>{editingPooja ? t.updatePooja : t.createPooja}</h2>
          </CardHeader>
          <CardBody>
            <form onSubmit={handleSubmit} noValidate>
              <div className="form-grid">
                <Input
                  id="poojaNameMl"
                  label={t.poojaNameMl}
                  value={formData.nameMl}
                  onChange={e => setFormData(prev => ({ ...prev, nameMl: e.target.value }))}
                  required
                />
                <Input
                  id="poojaNameEn"
                  label={t.poojaNameEn}
                  value={formData.nameEn}
                  onChange={e => setFormData(prev => ({ ...prev, nameEn: e.target.value }))}
                  required
                />
                <Input
                  id="poojaPrice"
                  type="number"
                  label={t.price}
                  value={formData.pricePaise}
                  onChange={e => setFormData(prev => ({ ...prev, pricePaise: e.target.value }))}
                  required
                  min="1"
                  step="1"
                />
              </div>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={formData.festival}
                  onChange={e => setFormData(prev => ({ ...prev, festival: e.target.checked }))}
                />
                <span>{t.festival}</span>
              </label>
              <div className="form-actions">
                <Button type="submit" variant="primary" loading={createPooja.isPending || updatePooja.isPending}>
                  {editingPooja ? t.updatePooja : t.createPooja}
                </Button>
                <Button variant="secondary" onClick={() => { setEditingPooja(null); setShowForm(false); }}>
                  {t.cancel}
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {/* Poojas Table */}
      <Card>
        <CardBody>
          {isLoading ? (
            <Loading message={t.loading} />
          ) : poojasError ? (
            <ErrorDisplay error={poojasError} retryLabel={t.retry} onRetry={() => refetch()} />
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>{t.poojaNameMl}</TH>
                  <TH>{t.poojaNameEn}</TH>
                  <TH>{t.price}</TH>
                  <TH>{t.receiptStatus}</TH>
                  <TH>{t.festival}</TH>
                  <TH>{t.needsReview}</TH>
                  <TH>{t.createdBy}</TH>
                  <TH>Actions</TH>
                </TR>
              </THead>
              <TBody>
                {poojas?.map(pooja => (
                  <TR key={pooja.id}>
                    <TD>{pooja.nameMl}</TD>
                    <TD>{pooja.nameEn}</TD>
                    <TD>{formatPaise(pooja.pricePaise, lang)}</TD>
                    <TD>
                      <Badge variant={pooja.active ? 'success' : 'danger'}>
                        {pooja.active ? t.active : t.cancelled}
                      </Badge>
                    </TD>
                    <TD>{pooja.festival ? <Badge variant="warning">{t.festival}</Badge> : '-'}</TD>
                    <TD>{pooja.needsReview ? <Badge variant="warning">{t.needsReview}</Badge> : '-'}</TD>
                    <TD>{pooja.createdBy}</TD>
                    <TD>
                      <div className="action-buttons">
                        {role === 'ADMIN' && (
                          <>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => { setEditingPooja(pooja); setShowForm(true); }}
                            >
                              {t.edit}
                            </Button>
                            {!pooja.active && (
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => updatePooja.mutateAsync({ id: pooja.id, data: { ...pooja, active: true } })}
                              >
                                {t.activate}
                              </Button>
                            )}
                            {pooja.active && (
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleDelete(pooja.id)}
                              >
                                {t.deactivate}
                              </Button>
                            )}
                            {pooja.needsReview && (
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => handleApprove(pooja.id)}
                                loading={approvePooja.isPending}
                              >
                                {t.approve}
                              </Button>
                            )}
                          </>
                        )}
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
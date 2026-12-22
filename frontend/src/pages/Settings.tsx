import { useState, FormEvent, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSettings, useUpdateSettings } from '../hooks/useApi';
import { text, type Language } from '../i18n';
import { Button, Input, Card, CardHeader, CardBody, Loading } from '../components/FormComponents';
import { ErrorDisplay } from '../components/ErrorDisplay';

function getLanguage(): Language {
  try {
    return (localStorage.getItem('language') as Language) || 'ml';
  } catch {
    return 'ml';
  }
}

export function Settings() {
  const { role, isAuthenticated } = useAuth();
  const lang = getLanguage();
  const t = text[lang];

  const { data: settings, isLoading, error: settingsError, refetch } = useSettings();
  const updateSettings = useUpdateSettings();

  const [formData, setFormData] = useState({
    templeNameMl: '',
    templeNameEn: '',
    addressMl: '',
    addressEn: '',
    upiId: '',
    lockMinutes: 15,
    printerName: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData({
        templeNameMl: settings.templeNameMl,
        templeNameEn: settings.templeNameEn,
        addressMl: settings.addressMl,
        addressEn: settings.addressEn,
        upiId: settings.upiId,
        lockMinutes: settings.lockMinutes,
        printerName: settings.printerName,
      });
    }
  }, [settings]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccess(false);

    try {
      await updateSettings.mutateAsync(formData);
      setSuccess(true);
      refetch();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save settings');
    }
  };

  if (!isAuthenticated || role !== 'ADMIN') {
    return <div className="page">Access denied</div>;
  }

  return (
    <div className="page settings-page">
      <div className="page-header">
        <h1>{t.settingsTitle}</h1>
      </div>

      <ErrorDisplay error={formError} />
      {success && <div className="success-message">{t.settingsSaved}</div>}

      <Card>
        <CardHeader>
          <h2>{t.templeNameMl} / {t.templeNameEn}</h2>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <Input
                id="templeNameMl"
                label={t.templeNameMl}
                value={formData.templeNameMl}
                onChange={e => setFormData(prev => ({ ...prev, templeNameMl: e.target.value }))}
              />
              <Input
                id="templeNameEn"
                label={t.templeNameEn}
                value={formData.templeNameEn}
                onChange={e => setFormData(prev => ({ ...prev, templeNameEn: e.target.value }))}
              />
              <Input
                id="addressMl"
                label={t.addressMl}
                value={formData.addressMl}
                onChange={e => setFormData(prev => ({ ...prev, addressMl: e.target.value }))}
              />
              <Input
                id="addressEn"
                label={t.addressEn}
                value={formData.addressEn}
                onChange={e => setFormData(prev => ({ ...prev, addressEn: e.target.value }))}
              />
            </div>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <h2>{t.upiId} &amp; {t.printerName}</h2>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <Input
                id="upiId"
                label={t.upiId}
                value={formData.upiId}
                onChange={e => setFormData(prev => ({ ...prev, upiId: e.target.value }))}
                placeholder="temple@upi"
              />
              <Input
                id="printerName"
                label={t.printerName}
                value={formData.printerName}
                onChange={e => setFormData(prev => ({ ...prev, printerName: e.target.value }))}
                placeholder="USB Printer"
              />
              <Input
                id="lockMinutes"
                type="number"
                label={t.autoLockMinutes}
                value={formData.lockMinutes}
                onChange={e => setFormData(prev => ({ ...prev, lockMinutes: parseInt(e.target.value) || 15 }))}
                min="1"
                max="120"
              />
            </div>
            <Button type="submit" variant="primary" loading={updateSettings.isPending} disabled={updateSettings.isPending}>
              {updateSettings.isPending ? <Loading /> : t.saveSettings}
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
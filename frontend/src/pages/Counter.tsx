import { useState, useEffect, FormEvent, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import {
  usePoojas,
  useCreateReceipt,
  usePrintReceipt,
  useConfirmPrint,
  useUpiQr,
} from '../hooks/useApi';
import { text, type Language } from '../i18n';
import { NAKSHATRAS, formatPaise } from '../types';
import {
  Button, Input, Select, Card, CardHeader, CardBody, Badge, Table, THead, TBody, TR, TH, TD,
  Loading
} from '../components/FormComponents';
import { ErrorDisplay } from '../components/ErrorDisplay';
import { useNavigate } from 'react-router-dom';

function getLanguage(): Language {
  try {
    return (localStorage.getItem('language') as Language) || 'ml';
  } catch {
    return 'ml';
  }
}

interface ReceiptItemForm {
  poojaId: number | null;
  devoteeName: string;
  nakshathra: number;
  poojaDate: string;
  amountPaise?: number;
}

export function Counter() {
  const { user, role, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const lang = getLanguage();
  const t = text[lang];

  const { data: poojas, isLoading: poojasLoading, error: poojasError } = usePoojas(true);
  const createReceipt = useCreateReceipt();
  const printReceipt = usePrintReceipt();
  const confirmPrint = useConfirmPrint();
  const upiQr = useUpiQr(0); // placeholder

  const [items, setItems] = useState<ReceiptItemForm[]>([{ poojaId: null, devoteeName: '', nakshathra: 1, poojaDate: today() }]);
  const [payment, setPayment] = useState<'CASH' | 'UPI'>('CASH');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [printError, setPrintError] = useState<{ receiptId: number; error: string } | null>(null);
  const [showUpiQr, setShowUpiQr] = useState<number | null>(null);
  const [upiQrBlob, setUpiQrBlob] = useState<Blob | null>(null);

  // Check if user is authenticated, redirect if not
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/counter' }, replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Reset error when items change
  useEffect(() => {
    setError(null);
  }, [items]);

  function today(): string {
    return new Date().toISOString().split('T')[0];
  }

  function addItem() {
    setItems([...items, { poojaId: null, devoteeName: '', nakshathra: 1, poojaDate: today() }]);
  }

  function removeItem(index: number) {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  }

  function updateItem(index: number, field: keyof ReceiptItemForm, value: unknown) {
    setItems(items.map((item, i) => i === index ? { ...item, [field]: value } : item));
  }

  function getPoojaName(poojaId: number | null): string {
    if (!poojaId) return t.donation;
    const pooja = poojas?.find(p => p.id === poojaId);
    return lang === 'ml' ? (pooja?.nameMl || '') : (pooja?.nameEn || '');
  }

  function getItemPrice(item: ReceiptItemForm): number {
    if (item.poojaId) {
      const pooja = poojas?.find(p => p.id === item.poojaId);
      return pooja?.pricePaise || 0;
    }
    return item.amountPaise || 0;
  }

  function calculateTotal(): number {
    return items.reduce((sum, item) => sum + getItemPrice(item), 0);
  }

  function validateForm(): boolean {
    if (items.length === 0) {
      setError(t.noPoojasSelected);
      return false;
    }
    for (const item of items) {
      if (!item.devoteeName.trim()) {
        setError(t.nameRequired);
        return false;
      }
      if (item.nakshathra < 1 || item.nakshathra > 27) {
        setError(t.invalidNakshathra);
        return false;
      }
      if (!item.poojaDate) {
        setError(t.dateRequired);
        return false;
      }
      if (item.poojaId) {
        const pooja = poojas?.find(p => p.id === item.poojaId);
        if (!pooja || !pooja.active) {
          setError(t.poojaInactive);
          return false;
        }
      } else {
        if (!item.amountPaise || item.amountPaise <= 0) {
          setError(t.amountInvalid);
          return false;
        }
      }
    }
    return true;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) return;

    const clientRequestId = `receipt-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    try {
      const receipt = await createReceipt.mutateAsync({
        clientRequestId,
        type: items.some(i => !i.poojaId) ? 'DONATION' : 'POOJA',
        payment,
        phone: phone || undefined,
        items: items.map(item => ({
          poojaId: item.poojaId || undefined,
          devoteeName: item.devoteeName,
          nakshathra: item.nakshathra,
          poojaDate: item.poojaDate,
          amountPaise: item.amountPaise,
        })),
      });

      // Auto-print original
      try {
        await printReceipt.mutateAsync({ id: receipt.id, copy: 'ORIGINAL' });
      } catch (printErr) {
        setPrintError({ receiptId: receipt.id, error: t.printFailed });
      }

      // Reset form
      setItems([{ poojaId: null, devoteeName: '', nakshathra: 1, poojaDate: today() }]);
      setPhone('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create receipt');
    }
  };

  const handlePrint = async (receiptId: number, copy: 'ORIGINAL' | 'DUPLICATE') => {
    try {
      await printReceipt.mutateAsync({ id: receiptId, copy });
    } catch (err) {
      setPrintError({ receiptId, error: t.printFailed });
    }
  };

  const handleConfirmPrint = async (receiptId: number) => {
    try {
      await confirmPrint.mutateAsync(receiptId);
    } catch (err) {
      setPrintError({ receiptId, error: 'Failed to confirm print' });
    }
  };

  const handleUpiQr = async (receiptId: number) => {
    try {
      const blob = await api.getBlob(`/receipts/${receiptId}/upi-qr`);
      setUpiQrBlob(blob);
      setShowUpiQr(receiptId);
    } catch (err) {
      setPrintError({ receiptId, error: t.upiNotConfigured });
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className="page counter-page">
      <div className="page-header">
        <h1>{t.counterTitle}</h1>
      </div>

      <ErrorDisplay error={error} onRetry={() => setError(null)} />

      {printError && (
        <ErrorDisplay
          error={new Error(printError.error)}
          onRetry={() => handlePrint(printError.receiptId, 'ORIGINAL')}
          retryLabel={t.printRetry}
        />
      )}

      <div className="counter-grid">
        {/* Left: Pooja Selection & Form */}
        <div className="counter-form">
          <Card>
            <CardHeader>
              <h2>{t.selectPoojas}</h2>
            </CardHeader>
            <CardBody>
              {poojasLoading ? (
                <Loading message={t.loading} />
              ) : poojasError ? (
                <ErrorDisplay error={poojasError} retryLabel={t.retry} />
              ) : (
                <>
                  <div className="pooja-list">
                    {poojas?.map(pooja => (
                      <label key={pooja.id} className="pooja-option">
                        <input
                          type="checkbox"
                          checked={items.some(i => i.poojaId === pooja.id)}
                          onChange={() => {
                            if (items.some(i => i.poojaId === pooja.id)) {
                              setItems(items.filter(i => i.poojaId !== pooja.id));
                            } else {
                              // Add as first item or replace first empty item
                              const emptyIndex = items.findIndex(i => !i.poojaId);
                              if (emptyIndex >= 0) {
                                updateItem(emptyIndex, 'poojaId', pooja.id);
                              } else {
                                addItem();
                                updateItem(items.length, 'poojaId', pooja.id);
                              }
                            }
                          }}
                        />
                        <span>
                          {lang === 'ml' ? pooja.nameMl : pooja.nameEn}
                          <Badge variant="info">{formatPaise(pooja.pricePaise, lang)}</Badge>
                          {pooja.festival && <Badge variant="warning">{t.festival}</Badge>}
                          {pooja.needsReview && <Badge variant="warning">{t.needsReview}</Badge>}
                        </span>
                      </label>
                    ))}
                  </div>
                  <Button variant="secondary" onClick={addItem} className="btn-add-pooja">
                    + {t.addPooja}
                  </Button>
                  <Button variant="secondary" onClick={() => {}} className="btn-add-donation">
                    + {t.addDonation}
                  </Button>
                </>
              )}
            </CardBody>
          </Card>

          {/* Devotee Details */}
          <Card>
            <CardHeader>
              <h2>{t.devoteeName} / {t.nakshathra} / {t.poojaDate}</h2>
            </CardHeader>
            <CardBody>
              {items.map((item, index) => (
                <div key={index} className="item-row">
                  <Select
                    id={`pooja-${index}`}
                    label={t.selectPoojas}
                    value={item.poojaId || ''}
                    onChange={e => updateItem(index, 'poojaId', e.target.value ? parseInt(e.target.value) : null)}
                  >
                    <option value="">{t.selectPoojas}</option>
                    {poojas?.map(p => (
                      <option key={p.id} value={p.id}>
                        {lang === 'ml' ? p.nameMl : p.nameEn} - {formatPaise(p.pricePaise, lang)}
                      </option>
                    ))}
                    <option value="donation">{t.donation}</option>
                  </Select>

                  <Input
                    id={`name-${index}`}
                    label={t.devoteeName}
                    value={item.devoteeName}
                    onChange={e => updateItem(index, 'devoteeName', e.target.value)}
                    placeholder={t.devoteeName}
                  />

                  <Select
                    id={`nakshathra-${index}`}
                    label={t.nakshathra}
                    value={item.nakshathra}
                    onChange={e => updateItem(index, 'nakshathra', parseInt(e.target.value))}
                  >
                    {NAKSHATRAS.map(n => (
                      <option key={n.value} value={n.value}>
                        {lang === 'ml' ? n.labelMl : n.labelEn}
                      </option>
                    ))}
                  </Select>

                  <Input
                    id={`date-${index}`}
                    type="date"
                    label={t.poojaDate}
                    value={item.poojaDate}
                    onChange={e => updateItem(index, 'poojaDate', e.target.value)}
                  />

                  {!item.poojaId && (
                    <Input
                      id={`amount-${index}`}
                      type="number"
                      label={t.amount}
                      value={item.amountPaise ? (item.amountPaise / 100).toFixed(2) : ''}
                      onChange={e => updateItem(index, 'amountPaise', e.target.value ? Math.round(parseFloat(e.target.value) * 100) : undefined)}
                      placeholder="0.00"
                      step="0.01"
                      min="0.01"
                    />
                  )}

                  {items.length > 1 && (
                    <Button variant="danger" onClick={() => removeItem(index)} className="btn-remove" aria-label={t.delete}>
                      ✕
                    </Button>
                  )}
                </div>
              ))}
            </CardBody>
          </Card>

          {/* Payment & Phone */}
          <Card>
            <CardHeader>
              <h2>{t.paymentMethod} &amp; {t.phone}</h2>
            </CardHeader>
            <CardBody>
              <div className="payment-options">
                <label className="payment-option">
                  <input
                    type="radio"
                    name="payment"
                    value="CASH"
                    checked={payment === 'CASH'}
                    onChange={() => setPayment('CASH')}
                  />
                  <span>{t.cash}</span>
                </label>
                <label className="payment-option">
                  <input
                    type="radio"
                    name="payment"
                    value="UPI"
                    checked={payment === 'UPI'}
                    onChange={() => setPayment('UPI')}
                  />
                  <span>{t.upi}</span>
                </label>
              </div>
              <Input
                id="phone"
                type="tel"
                label={t.phone}
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="9876543210"
              />
            </CardBody>
          </Card>

          {/* Total & Submit */}
          <Card className="total-card">
            <CardBody>
              <div className="total-row">
                <span>{t.total}</span>
                <strong>{formatPaise(calculateTotal(), lang)}</strong>
              </div>
              <Button
                type="submit"
                form="counter-form"
                variant="primary"
                className="btn-full btn-submit"
                loading={createReceipt.isPending}
                disabled={createReceipt.isPending}
              >
                {createReceipt.isPending ? <Loading message={t.saving} /> : t.saveAndPrint}
              </Button>
            </CardBody>
          </Card>
        </div>

        {/* Right: Quick Actions / Festival Mode */}
        <div className="counter-sidebar">
          <Card>
            <CardHeader>
              <h2>Quick Actions</h2>
            </CardHeader>
            <CardBody>
              <div className="quick-actions">
                <Button variant="secondary" onClick={() => navigate('/receipts')}>
                  {t.navReceipts}
                </Button>
                <Button variant="secondary" onClick={() => navigate('/closing')}>
                  {t.navClosing}
                </Button>
                <Button variant="secondary" onClick={() => navigate('/priest-list')}>
                  {t.navPriestList}
                </Button>
                {role === 'ADMIN' && (
                  <>
                    <Button variant="secondary" onClick={() => navigate('/poojas')}>
                      {t.navPoojas}
                    </Button>
                    <Button variant="secondary" onClick={() => navigate('/settings')}>
                      {t.navSettings}
                    </Button>
                  </>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Today's Date & Nakshathra */}
          <Card>
            <CardHeader>
              <h2>Today</h2>
            </CardHeader>
            <CardBody>
              <p className="today-date">{new Date().toLocaleDateString(lang === 'ml' ? 'ml-IN' : 'en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p className="today-nakshathra">{t.nakshathraOfDay}: {NAKSHATRAS[new Date().getDay() % 27]?.[lang === 'ml' ? 'labelMl' : 'labelEn'] || '-'}</p>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* UPI QR Modal */}
      {showUpiQr && upiQrBlob && (
        <div className="modal-overlay" onClick={() => { setShowUpiQr(null); setUpiQrBlob(null); }}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{t.upi} QR Code</h3>
            <img src={URL.createObjectURL(upiQrBlob)} alt="UPI QR" />
            <Button variant="primary" onClick={() => { setShowUpiQr(null); setUpiQrBlob(null); }}>
              {t.close}
            </Button>
          </div>
        </div>
      )}

      <form id="counter-form" onSubmit={handleSubmit} hidden>
        {/* Hidden form for enter key submission */}
      </form>
    </div>
  );
}
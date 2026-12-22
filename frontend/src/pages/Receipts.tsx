import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import { useReceipts, useCancelReceipt, usePrintReceipt, useConfirmPrint, useUpiQr } from '../hooks/useApi';
import { text, type Language } from '../i18n';
import { formatPaise, formatDate, formatDateTime, type Receipt, type ReceiptType, type ReceiptStatus, type ReceiptSearchParams } from '../types';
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

export function Receipts() {
  const { role } = useAuth();
  const lang = getLanguage();
  const t = text[lang];

  const [searchParams, setSearchParams] = useState<ReceiptSearchParams>({
    from: '',
    to: '',
    q: '',
    type: undefined,
    status: undefined,
    page: 0,
    size: 20,
  });
  const [cancelReceiptId, setCancelReceiptId] = useState<number | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const { data, isLoading, error, refetch } = useReceipts(searchParams);
  const cancelReceipt = useCancelReceipt();
  const printReceipt = usePrintReceipt();
  const confirmPrint = useConfirmPrint();

  const handleSearch = (params: Partial<ReceiptSearchParams>) => {
    setSearchParams((prev: ReceiptSearchParams) => ({ ...prev, ...params, page: 0 }));
  };

  const handlePageChange = (page: number) => {
    setSearchParams((prev: ReceiptSearchParams) => ({ ...prev, page }));
  };

  const handleCancel = async (receiptId: number) => {
    if (!cancelReason.trim()) return;
    try {
      await cancelReceipt.mutateAsync({ id: receiptId, reason: cancelReason });
      setCancelReceiptId(null);
      setCancelReason('');
      refetch();
    } catch (err) {
      // Error handled by ErrorDisplay
    }
  };

  const handlePrint = async (receiptId: number, copy: 'ORIGINAL' | 'DUPLICATE') => {
    try {
      await printReceipt.mutateAsync({ id: receiptId, copy });
    } catch (err) {
      // Error handled by ErrorDisplay
    }
  };

  const handleConfirmPrint = async (receiptId: number) => {
    try {
      await confirmPrint.mutateAsync(receiptId);
    } catch (err) {
      // Error handled by ErrorDisplay
    }
  };

  const handleUpiQr = async (receiptId: number) => {
    try {
      const blob = await api.getBlob(`/receipts/${receiptId}/upi-qr`);
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (err) {
      // Error handled by ErrorDisplay
    }
  };

  return (
    <div className="page receipts-page">
      <div className="page-header">
        <h1>{t.receiptsTitle}</h1>
      </div>

      {/* Search Filters */}
      <Card>
        <CardHeader>
          <h2>{t.search}</h2>
        </CardHeader>
        <CardBody>
          <div className="search-form">
            <Input
              id="search-q"
              placeholder={t.search}
              value={searchParams.q}
              onChange={e => handleSearch({ q: e.target.value })}
            />
            <Select
              id="search-type"
              value={searchParams.type}
              onChange={e => handleSearch({ type: e.target.value as ReceiptType })}
            >
              <option value="">{t.receiptType}</option>
              <option value="POOJA">{t.pooja}</option>
              <option value="DONATION">{t.donation}</option>
            </Select>
            <Select
              id="search-status"
              value={searchParams.status}
              onChange={e => handleSearch({ status: e.target.value as ReceiptStatus })}
            >
              <option value="">{t.receiptStatus}</option>
              <option value="ACTIVE">{t.active}</option>
              <option value="CANCELLED">{t.cancelled}</option>
            </Select>
            <Input
              id="search-from"
              type="date"
              label={t.from}
              value={searchParams.from}
              onChange={e => handleSearch({ from: e.target.value })}
            />
            <Input
              id="search-to"
              type="date"
              label={t.to}
              value={searchParams.to}
              onChange={e => handleSearch({ to: e.target.value })}
            />
          </div>
        </CardBody>
      </Card>

      {/* Results Table */}
      <Card>
        <CardBody>
          {isLoading ? (
            <Loading message={t.loading} />
          ) : error ? (
            <ErrorDisplay error={error} retryLabel={t.retry} onRetry={() => refetch()} />
          ) : data && data.items.length === 0 ? (
            <p className="no-results">{t.search} - {t.noPoojasSelected}</p>
          ) : (
            <>
              <Table>
                <THead>
                  <TR>
                    <TH>{t.receiptNumber}</TH>
                    <TH>{t.receiptType}</TH>
                    <TH>{t.receiptDate}</TH>
                    <TH>{t.receiptStatus}</TH>
                    <TH>{t.receiptTotal}</TH>
                    <TH>{t.receiptPayment}</TH>
                    <TH>{t.receiptPhone}</TH>
                    <TH>{t.printStatus}</TH>
                    <TH>{t.receiptCancelReason}</TH>
                    <TH>Actions</TH>
                  </TR>
                </THead>
                <TBody>
                  {data!.items.map((receipt: Receipt) => (
                    <TR key={receipt.id}>
                      <TD>{receipt.type}-{receipt.number}</TD>
                      <TD>
                        <Badge variant={receipt.type === 'DONATION' ? 'info' : 'default'}>
                          {receipt.type === 'POOJA' ? t.pooja : t.donation}
                        </Badge>
                      </TD>
                      <TD>{formatDate(receipt.createdAt, lang)}</TD>
                      <TD>
                        <Badge variant={receipt.status === 'CANCELLED' ? 'danger' : 'success'}>
                          {receipt.status === 'ACTIVE' ? t.active : t.cancelled}
                        </Badge>
                      </TD>
                      <TD>{formatPaise(receipt.totalPaise, lang)}</TD>
                      <TD>{receipt.payment}</TD>
                      <TD>{receipt.phone || '-'}</TD>
                      <TD>
                        {receipt.items[0]?.poojaId && (
                          <>
                            {receipt.items.map((item, i) => (
                              <Badge key={i} variant="info" className="print-badge">
                                {t.queued}
                              </Badge>
                            ))}
                          </>
                        )}
                      </TD>
                      <TD>{receipt.cancelReason || '-'}</TD>
                      <TD>
                        <div className="action-buttons">
                          {receipt.status === 'ACTIVE' && (
                            <>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handlePrint(receipt.id, 'ORIGINAL')}
                                loading={printReceipt.isPending}
                              >
                                {t.printOriginal}
                              </Button>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handlePrint(receipt.id, 'DUPLICATE')}
                                loading={printReceipt.isPending}
                              >
                                {t.printDuplicate}
                              </Button>
                              {receipt.payment === 'UPI' && (
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => handleUpiQr(receipt.id)}
                                >
                                  {t.upi} QR
                                </Button>
                              )}
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => setCancelReceiptId(receipt.id)}
                              >
                                {t.cancelReceipt}
                              </Button>
                            </>
                          )}
                          {receipt.status === 'CANCELLED' && (
                            <span className="cancelled-badge">{t.cancelled}</span>
                          )}
                        </div>
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>

              {/* Pagination */}
              {data && data.total > (searchParams.size ?? 20) && (
                <div className="pagination">
                  <Button
                    variant="secondary"
                    onClick={() => handlePageChange((searchParams.page ?? 0) - 1)}
                    disabled={(searchParams.page ?? 0) === 0}
                  >
                    {t.previous}
                  </Button>
                  <span className="page-info">
                    {t.page} {(searchParams.page ?? 0) + 1} {t.of} {Math.ceil(data.total / (searchParams.size ?? 20))}
                  </span>
                  <Button
                    variant="secondary"
                    onClick={() => handlePageChange((searchParams.page ?? 0) + 1)}
                    disabled={((searchParams.page ?? 0) + 1) * (searchParams.size ?? 20) >= data.total}
                  >
                    {t.next}
                  </Button>
                </div>
              )}
            </>
          )}
        </CardBody>
      </Card>

      {/* Cancel Modal */}
      {cancelReceiptId && (
        <div className="modal-overlay" onClick={() => { setCancelReceiptId(null); setCancelReason(''); }}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{t.cancelReceipt}</h3>
            <p>{t.cancelConfirm}</p>
            <div className="modal-field">
              <label>{t.cancelReason}</label>
              <textarea
                value={cancelReason}
                onChange={e => setCancelReason(e.target.value)}
                required
                rows={3}
              />
            </div>
            <div className="modal-actions">
              <Button variant="secondary" onClick={() => { setCancelReceiptId(null); setCancelReason(''); }}>
                {t.cancel}
              </Button>
              <Button variant="danger" onClick={() => handleCancel(cancelReceiptId)}>
                {t.confirm}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
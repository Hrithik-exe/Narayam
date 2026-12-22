import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import { api } from '../api/client';
import {
  Pooja, Receipt, ReceiptSearchParams, ReceiptSearchResponse,
  Settings, User, Devotee, CalendarDay, CalendarNextResponse,
  ClosingReport, PriestListEntry, DashboardData, AuditEntry, AuditResponse,
  PrintJob
} from '../types';

// Poojas
export function usePoojas(active = true) {
  return useQuery<Pooja[]>({
    queryKey: ['poojas', active],
    queryFn: () => api.get<Pooja[]>('/poojas', { params: { active } }),
  });
}

export function useCreatePooja() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { nameMl: string; nameEn: string; pricePaise: number; festival?: boolean }) =>
      api.post<Pooja>('/poojas', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['poojas'] }),
  });
}

export function useUpdatePooja() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { nameMl: string; nameEn: string; pricePaise: number; festival?: boolean; active?: boolean } }) =>
      api.put<Pooja>(`/poojas/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['poojas'] }),
  });
}

export function useDeletePooja() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/poojas/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['poojas'] }),
  });
}

export function useApprovePooja() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.post<Pooja>(`/poojas/${id}/review`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['poojas'] }),
  });
}

// Receipts
export function useReceipts(params: ReceiptSearchParams = {}) {
  return useQuery<ReceiptSearchResponse>({
    queryKey: ['receipts', params],
    queryFn: () => api.get<ReceiptSearchResponse>('/receipts', { params }),
  });
}

export function useReceipt(id: number) {
  return useQuery<Receipt>({
    queryKey: ['receipt', id],
    queryFn: () => api.get<Receipt>(`/receipts/${id}`),
    enabled: !!id,
  });
}

export function useCreateReceipt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      clientRequestId: string;
      type: 'POOJA' | 'DONATION';
      payment: 'CASH' | 'UPI';
      phone?: string;
      items: Array<{
        poojaId?: number;
        devoteeName: string;
        nakshathra: number;
        poojaDate: string;
        amountPaise?: number;
      }>;
    }) => api.post<Receipt>('/receipts', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['receipts'] }),
  });
}

export function useCancelReceipt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      api.post<Receipt>(`/receipts/${id}/cancel`, { reason }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['receipts'] }),
  });
}

export function usePrintReceipt() {
  return useMutation({
    mutationFn: ({ id, copy }: { id: number; copy: 'ORIGINAL' | 'DUPLICATE' }) =>
      api.post<PrintJob>(`/receipts/${id}/print`, { copy }),
  });
}

export function useConfirmPrint() {
  return useMutation({
    mutationFn: (id: number) => api.post<PrintJob>(`/print-jobs/${id}/confirm`),
  });
}

export function useUpiQr(id: number) {
  return useQuery<Blob>({
    queryKey: ['upi-qr', id],
    queryFn: () => api.getBlob(`/receipts/${id}/upi-qr`),
    enabled: !!id,
  });
}

// Settings
export function useSettings() {
  return useQuery<Settings>({
    queryKey: ['settings'],
    queryFn: () => api.get<Settings>('/settings'),
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Settings) => api.put<Settings>('/settings', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['settings'] }),
  });
}

// Users
export function useUsers() {
  return useQuery<User[]>({
    queryKey: ['users'],
    queryFn: () => api.get<User[]>('/users'),
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { username: string; password: string; role: 'ADMIN' | 'COUNTER' }) =>
      api.post<User>('/users', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { role?: 'ADMIN' | 'COUNTER'; active?: boolean; password?: string } }) =>
      api.put<User>(`/users/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });
}

// Audit
export function useAudit(params: { from?: string; to?: string; page?: number; size?: number } = {}) {
  return useQuery<AuditResponse>({
    queryKey: ['audit', params],
    queryFn: () => api.get<AuditResponse>('/audit', { params }),
  });
}

// Devotees
export function useDevotee(phone: string) {
  return useQuery<Devotee>({
    queryKey: ['devotee', phone],
    queryFn: () => api.get<Devotee>(`/devotees`, { params: { phone } }),
    enabled: !!phone,
  });
}

export function useCreateDevotee() {
  return useMutation({
    mutationFn: (data: { phone: string; consentSave: boolean; consentMessage: boolean; family: { name: string; nakshathra: number }[] }) =>
      api.post<Devotee>('/devotees', data),
  });
}

// Calendar
export function useCalendar(date: string) {
  return useQuery<CalendarDay>({
    queryKey: ['calendar', date],
    queryFn: () => api.get<CalendarDay>(`/calendar/${date}`),
    enabled: !!date,
  });
}

export function useNextCalendar(star: number, month: number, from: string, months?: number) {
  return useQuery<CalendarNextResponse[]>({
    queryKey: ['calendar-next', star, month, from, months],
    queryFn: () => api.get<CalendarNextResponse[]>('/calendar/next', {
      params: { star, month, from, months },
    }),
    enabled: !!star && !!month && !!from,
  });
}

export function useCorrectCalendar() {
  return useMutation({
    mutationFn: ({ date, data }: { date: string; data: { kollavarsham: { year: number; month: number; day: number }; nakshathra: number; reason: string } }) =>
      api.put<CalendarDay>(`/calendar/${date}`, data),
  });
}

// Closing
export function useClosing(date: string) {
  return useQuery<ClosingReport>({
    queryKey: ['closing', date],
    queryFn: () => api.get<ClosingReport>(`/closing/${date}`),
    enabled: !!date,
  });
}

export function useCloseDay() {
  return useMutation({
    mutationFn: (date: string) => api.post<ClosingReport>(`/closing/${date}`),
  });
}

// Priest List
export function usePriestList(date: string) {
  return useQuery<PriestListEntry[]>({
    queryKey: ['priest-list', date],
    queryFn: () => api.get<PriestListEntry[]>('/priest-list', { params: { date } }),
    enabled: !!date,
  });
}

// Dashboard
export function useDashboard(from?: string, to?: string) {
  return useQuery<DashboardData>({
    queryKey: ['dashboard', from, to],
    queryFn: () => api.get<DashboardData>('/dashboard', { params: { from, to } }),
  });
}

// Upcoming
export function useUpcoming(from?: string, to?: string) {
  return useQuery<{
    itemId: number;
    devoteeName: string;
    poojaNameMl: string;
    poojaNameEn: string;
    poojaDate: string;
    phone: string;
    nakshathra: number;
    reminder: null | { channel: string; status: string; at: string };
  }[]>({
    queryKey: ['upcoming', from, to],
    queryFn: () => api.get('/reminders/upcoming', { params: { from, to } }),
  });
}

export function useSendReminder() {
  return useMutation({
    mutationFn: (data: { itemId: number; channel: 'WHATSAPP' | 'SMS'; status: 'OPENED' | 'MARKED_SENT' }) =>
      api.post('/reminders', data),
  });
}

// Export
export function useExport(params: { from?: string; to?: string; poojaId?: number } = {}) {
  const searchParams = new URLSearchParams();
  if (params.from) searchParams.set('from', params.from);
  if (params.to) searchParams.set('to', params.to);
  if (params.poojaId) searchParams.set('poojaId', params.poojaId.toString());
  const queryString = searchParams.toString();
  const url = `/export.xlsx${queryString ? `?${queryString}` : ''}`;
  return useMutation({
    mutationFn: () => api.getBlob(url),
  });
}

// Backups
export function useBackups() {
  return useQuery<{ id: number; createdAt: string; sizeBytes: number; verified: boolean }[]>({
    queryKey: ['backups'],
    queryFn: () => api.get('/backups'),
  });
}

export function useCreateBackup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post('/backups'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['backups'] }),
  });
}
export type Language = 'en' | 'ml';

export type Role = 'ADMIN' | 'COUNTER';

export type PaymentMethod = 'CASH' | 'UPI';

export type ReceiptType = 'POOJA' | 'DONATION';

export type ReceiptStatus = 'ACTIVE' | 'CANCELLED';

export type PrintCopy = 'ORIGINAL' | 'DUPLICATE';

export type PrintStatus = 'QUEUED' | 'SENT' | 'FAILED' | 'CONFIRMED_BY_USER';

export interface User {
  id: number;
  username: string;
  role: Role;
  active: boolean;
}

export interface Pooja {
  id: number;
  nameMl: string;
  nameEn: string;
  pricePaise: number;
  active: boolean;
  festival: boolean;
  needsReview: boolean;
  createdBy: string;
  createdAt: string;
}

export interface ReceiptItem {
  id: number;
  poojaId: number | null;
  nameMl: string;
  nameEn: string;
  pricePaise: number;
  devoteeName: string;
  nakshathra: number;
  poojaDate: string;
}

export interface Receipt {
  id: number;
  type: ReceiptType;
  number: number;
  createdAt: string;
  createdBy: string;
  payment: PaymentMethod;
  totalPaise: number;
  phone: string | null;
  status: ReceiptStatus;
  cancelReason: string | null;
  cancelledBy: string | null;
  cancelledAt: string | null;
  items: ReceiptItem[];
}

export interface ReceiptSearchParams {
  from?: string;
  to?: string;
  q?: string;
  type?: ReceiptType;
  status?: ReceiptStatus;
  page?: number;
  size?: number;
}

export interface ReceiptSearchResponse {
  items: Receipt[];
  total: number;
}

export interface Settings {
  templeNameMl: string;
  templeNameEn: string;
  addressMl: string;
  addressEn: string;
  upiId: string;
  lockMinutes: number;
  printerName: string;
}

export interface PrintJob {
  id: number;
  receiptId: number;
  copy: PrintCopy;
  status: PrintStatus;
  error: string | null;
  at: string;
}

export interface Devotee {
  id: number;
  phone: string;
  consentSave: boolean;
  consentMessage: boolean;
  family: FamilyMember[];
}

export interface FamilyMember {
  id: number;
  name: string;
  nakshathra: number;
}

export interface CalendarDay {
  date: string;
  kollavarsham: { year: number; month: number; day: number };
  nakshathra: number;
  overridden: boolean;
}

export interface CalendarNextResponse {
  date: string;
  kollavarsham: { year: number; month: number; day: number };
  nakshathra: number;
}

export interface ClosingReport {
  date: string;
  cashPaise: number;
  upiPaise: number;
  donationPaise: number;
  cancelled: { number: number; type: ReceiptType; totalPaise: number; cancelReason: string }[];
  closed: boolean;
}

export interface PriestListEntry {
  pooja: { id: number; nameMl: string; nameEn: string };
  entries: { devoteeName: string; nakshathra: number }[];
}

export interface DashboardData {
  dailyPaise: { date: string; totalPaise: number }[];
  monthlyPaise: { month: string; totalPaise: number }[];
  topPoojas: { poojaId: number; nameMl: string; nameEn: string; count: number; totalPaise: number }[];
  donationPaise: number;
  byPayment: { cashPaise: number; upiPaise: number };
  busyDays: { date: string; receipts: number }[];
  upcoming: { date: string; count: number }[];
}

export interface AuditEntry {
  id: number;
  at: string;
  username: string | null;
  action: string;
  entity: string;
  entityId: number | null;
  detail: string;
}

export interface AuditResponse {
  items: AuditEntry[];
  total: number;
}

export interface ApiError {
  code: string;
  fields?: Record<string, string>;
}

export interface NakshathraOption {
  value: number;
  labelEn: string;
  labelMl: string;
}

export const NAKSHATRAS: NakshathraOption[] = [
  { value: 1, labelEn: 'Ashwathi', labelMl: 'അശ്വതി' },
  { value: 2, labelEn: 'Bharani', labelMl: 'ഭരണി' },
  { value: 3, labelEn: 'Karthika', labelMl: 'കാർത്തിക' },
  { value: 4, labelEn: 'Rohini', labelMl: 'രോഹിണി' },
  { value: 5, labelEn: 'Makayiram', labelMl: 'മകയിരം' },
  { value: 6, labelEn: 'Thiruvathira', labelMl: 'തിരുവാതിര' },
  { value: 7, labelEn: 'Punartham', labelMl: 'പുണർതം' },
  { value: 8, labelEn: 'Pooyam', labelMl: 'പൂയം' },
  { value: 9, labelEn: 'Ayilyam', labelMl: 'ആയില്യം' },
  { value: 10, labelEn: 'Makam', labelMl: 'മകം' },
  { value: 11, labelEn: 'Pooram', labelMl: 'പൂരം' },
  { value: 12, labelEn: 'Uthram', labelMl: 'ഉത്രം' },
  { value: 13, labelEn: 'Atham', labelMl: 'അത്തം' },
  { value: 14, labelEn: 'Chithira', labelMl: 'ചിത്തിര' },
  { value: 15, labelEn: 'Chothi', labelMl: 'ചോതി' },
  { value: 16, labelEn: 'Vishakham', labelMl: 'വിശാഖം' },
  { value: 17, labelEn: 'Anizham', labelMl: 'അനിഴം' },
  { value: 18, labelEn: 'Thrikketta', labelMl: 'തൃക്കേട്ട' },
  { value: 19, labelEn: 'Moolam', labelMl: 'മൂലം' },
  { value: 20, labelEn: 'Pooradam', labelMl: 'പൂരാടം' },
  { value: 21, labelEn: 'Uthradam', labelMl: 'ഉത്രാടം' },
  { value: 22, labelEn: 'Thiruvonam', labelMl: 'തിരുവോണം' },
  { value: 23, labelEn: 'Avittam', labelMl: 'അവിട്ടം' },
  { value: 24, labelEn: 'Chathayam', labelMl: 'ചതയം' },
  { value: 25, labelEn: 'Pooruruttathi', labelMl: 'പൂരുരുട്ടാതി' },
  { value: 26, labelEn: 'Uthrattathi', labelMl: 'ഉത്രട്ടാതി' },
  { value: 27, labelEn: 'Revathi', labelMl: 'രേവതി' },
];

export const MALAYALAM_MONTHS = [
  { value: 1, labelEn: 'Chingam', labelMl: 'ചിങ്ങം' },
  { value: 2, labelEn: 'Kanni', labelMl: 'കന്നി' },
  { value: 3, labelEn: 'Thulam', labelMl: 'തുലാം' },
  { value: 4, labelEn: 'Vrischikam', labelMl: 'വൃശ്ചികം' },
  { value: 5, labelEn: 'Dhanu', labelMl: 'ധനു' },
  { value: 6, labelEn: 'Makaram', labelMl: 'മകരം' },
  { value: 7, labelEn: 'Kumbham', labelMl: 'കുംഭം' },
  { value: 8, labelEn: 'Meenam', labelMl: 'മീനം' },
  { value: 9, labelEn: 'Medam', labelMl: 'മേടം' },
  { value: 10, labelEn: 'Edavam', labelMl: 'ഏടവം' },
  { value: 11, labelEn: 'Midhunam', labelMl: 'മിഥുനം' },
  { value: 12, labelEn: 'Karkidakam', labelMl: 'കർക്കിടാകം' },
];

export function formatPaise(paise: number, lang: Language): string {
  const rupees = paise / 100;
  return lang === 'ml'
    ? `₹${rupees.toLocaleString('ml-IN', { minimumFractionDigits: 2 })}`
    : `₹${rupees.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
}

export function formatDate(dateStr: string, lang: Language): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString(lang === 'ml' ? 'ml-IN' : 'en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr: string, lang: Language): string {
  const date = new Date(dateStr);
  return date.toLocaleString(lang === 'ml' ? 'ml-IN' : 'en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatBytes(bytes: number, lang: Language): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
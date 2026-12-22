import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';

const API_BASE = '/api';

class ApiClient {
  private client: AxiosInstance;
  private csrfToken: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE,
      withCredentials: true,
      headers: { 'Content-Type': 'application/json' },
    });

    this.client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
      if (this.csrfToken) {
        config.headers['X-CSRF-Token'] = this.csrfToken;
      }
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<{ code: string; fields?: Record<string, string> }>) => {
        if (error.response?.status === 401 && error.response.data?.code === 'SESSION_LOCKED') {
          window.dispatchEvent(new CustomEvent('session-locked'));
        }
        return Promise.reject(error);
      }
    );
  }

  setCsrfToken(token: string) {
    this.csrfToken = token;
  }

  async get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
    const response = await this.client.get<T>(url, { params });
    return response.data;
  }

  async post<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.client.post<T>(url, data);
    return response.data;
  }

  async put<T>(url: string, data?: unknown): Promise<T> {
    const response = await this.client.put<T>(url, data);
    return response.data;
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.client.delete<T>(url);
    return response.data;
  }

  async getBlob(url: string): Promise<Blob> {
    const response = await this.client.get(url, { responseType: 'blob' });
    return response.data;
  }

  isApiError(error: unknown): error is AxiosError<{ code: string; fields?: Record<string, string> }> {
    return axios.isAxiosError(error);
  }

  getErrorCode(error: unknown): string {
    if (this.isApiError(error)) {
      return error.response?.data?.code || 'UNKNOWN_ERROR';
    }
    return 'NETWORK_ERROR';
  }

  getErrorFields(error: unknown): Record<string, string> | undefined {
    if (this.isApiError(error)) {
      return error.response?.data?.fields;
    }
    return undefined;
  }
}

export const api = new ApiClient();

// Error code to message mapping
export const errorMessages: Record<string, { en: string; ml: string }> = {
  NOT_LOGGED_IN: { en: 'Please log in to continue', ml: 'ദയവായി ലോഗിൻ ചെയ്യുക' },
  SESSION_LOCKED: { en: 'Session locked due to inactivity', ml: 'നിഷ്ക്രിയതയാൽ സെഷൻ ലോക്ക് ചെയ്തിട്ടുണ്ട്' },
  FORBIDDEN: { en: 'You do not have permission', ml: 'നിങ്ങൾക്കു അനുമതി ഇല്ല' },
  INVALID_CREDENTIALS: { en: 'Invalid username or password', ml: 'ഉപയോക്തൃനാമം അല്ലെങ്കിൽ പാസ്‌വേഡ് തെറ്റാണ്' },
  ACCOUNT_INACTIVE: { en: 'Account is deactivated', ml: 'അക്കൗണ്ട് നിഷ്ക്രിയമാണ്' },
  SETUP_ALREADY_DONE: { en: 'Setup already completed', ml: 'സെറ്റപ്പ ইতijan  പൂർത്തിയായിട്ടുണ്ട്' },
  VALIDATION_FAILED: { en: 'Please check the entered values', ml: 'ദയവായി നൽകിയ മൂല്യങ്ങൾ പരിശോധിക്കുക' },
  NAME_EXISTS: { en: 'A pooja with this name already exists', ml: 'ഈ പേരിലുള്ള പൂജ ഇതിനകം ഉണ്ട്' },
  POOJA_NOT_FOUND: { en: 'Pooja not found', ml: 'പൂജ കണ്ടെത്താനായില്ല' },
  POOJA_INACTIVE: { en: 'This pooja is not available', ml: 'ഈ പൂജ ലഭ്യമല്ല' },
  ITEMS_EMPTY: { en: 'At least one item is required', ml: 'കുറഞ്ഞതിൽ ഒന്ന് ആവശ്യമാണ്' },
  POOJA_ID_REQUIRED: { en: 'Pooja selection is required', ml: 'പൂജ തിരഞ്ഞെടുക്കുക' },
  NAKSHATHRA_INVALID: { en: 'Invalid nakshathra', ml: 'നക്ഷത്രം തെറ്റാണ്' },
  DATE_INVALID: { en: 'Invalid date', ml: 'തീയതി തെറ്റാണ്' },
  AMOUNT_INVALID: { en: 'Invalid amount', ml: 'തുക തെറ്റാണ്' },
  RECEIPT_NOT_FOUND: { en: 'Receipt not found', ml: 'രസീത് കണ്ടെത്താനായില്ല' },
  REASON_REQUIRED: { en: 'Cancellation reason is required', ml: 'റദ്ദാക്കാനുള്ള കാരണം ആവശ്യമാണ്' },
  RECEIPT_ALREADY_CANCELLED: { en: 'Receipt is already cancelled', ml: 'രസീത് ഇതിനകം റദ്ദാക്കിയിട്ടുണ്ട്' },
  USERNAME_TAKEN: { en: 'Username already taken', ml: 'ഉപയോക്തൃനാമം ഉപയോഗിക്കപ്പെട്ടിട്ടുണ്ട്' },
  PASSWORD_WEAK: { en: 'Password must be at least 8 characters', ml: 'പാസ്‌വേഡ് കുറഞ്ഞത് 8 അക്ഷരങ്ങളുടെതായിരിക്കണം' },
  LAST_ADMIN: { en: 'Cannot remove the last admin', ml: 'അവസാന അഡ്മിനെ നീക്കം ചെയ്യാനാവില്ല' },
  USER_NOT_FOUND: { en: 'User not found', ml: 'ഉപയോക്താവിനെ കണ്ടെത്താനായില്ല' },
  UNKNOWN_ERROR: { en: 'An unexpected error occurred', ml: 'പ്രതീക്ഷിക്കാത്ത ഒരു പിശക് സംഭവിച്ചു' },
  NETWORK_ERROR: { en: 'Cannot reach the server', ml: 'സെർവറുമായി ബന്ധപ്പെടാനായില്ല' },
  PRINTER_NOT_CONFIGURED: { en: 'Printer not configured', ml: 'പ്രിന്റർ ക്രമീകരിച്ചിട്ടില്ല' },
  UPI_NOT_CONFIGURED: { en: 'UPI ID not configured', ml: 'യുപിഐ ഐഡി ക്രമീകരിച്ചിട്ടില്ല' },
};
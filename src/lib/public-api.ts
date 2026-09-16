const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? '').trim().replace(/\/$/, '');
const PROJECT_API_KEY = (process.env.NEXT_PUBLIC_PROJECT_API_KEY ?? process.env.NEXT_PUBLIC_APPLIN_API_KEY ?? '').trim();
const WORKSPACE_ID = (process.env.NEXT_PUBLIC_WORKSPACE_ID ?? process.env.NEXT_PUBLIC_APPLIN_WORKSPACE_ID ?? '').trim();

function getApiUrl(): string {
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? '').trim().replace(/\/$/, '');
  if (!apiUrl) {
    throw new Error('NEXT_PUBLIC_API_URL não está configurada.');
  }

  return apiUrl;
}

interface ApiErrorPayload {
  message?: string | string[];
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(PROJECT_API_KEY ? { Authorization: `Bearer ${PROJECT_API_KEY}` } : {}),
    ...(WORKSPACE_ID ? { 'x-workspace-id': WORKSPACE_ID } : {}),
    ...(init?.headers as Record<string, string>),
  };

  const response = await fetch(`${getApiUrl()}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    let message = `Não foi possível concluir a solicitação (${response.status}).`;
    try {
      const payload = await response.json() as ApiErrorPayload;
      if (typeof payload.message === 'string') message = payload.message;
      if (Array.isArray(payload.message)) message = payload.message.join(', ');
    } catch {
      // Keep the generic message when the API does not return JSON.
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export interface PublicResumeResponse {
  resumeId: string;
  status: string;
}

export interface PublicCheckoutResponse {
  initPoint: string;
  preferenceId: string;
  orderId: string;
}

export interface PublicOrderStatus {
  status: string;
  isMicroSaas?: boolean;
  productStatus?: string;
  paymentUrl?: string;
  amount?: number;
  currency?: string;
  offerLabel?: string;
}

export function createPublicResume(input: {
  email: string;
  file: File;
  jobDescription?: string;
}): Promise<PublicResumeResponse> {
  const formData = new FormData();
  formData.append('email', input.email);
  formData.append('targetLanguage', 'pt');
  formData.append('file', input.file);
  if (input.jobDescription?.trim()) formData.append('jobDescription', input.jobDescription.trim());

  return request<PublicResumeResponse>('/v1/products/applin/resumes', {
    method: 'POST',
    body: formData,
  });
}

export function createPublicCheckout(input: {
  email: string;
  resumeId: string;
  serviceIds: string[];
  returnUrl: string;
}): Promise<PublicCheckoutResponse> {
  return request<PublicCheckoutResponse>('/v1/products/applin/billing/checkout', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function getPublicOrderStatus(orderId: string): Promise<PublicOrderStatus> {
  return request<PublicOrderStatus>(`/v1/products/applin/billing/orders/${encodeURIComponent(orderId)}`);
}

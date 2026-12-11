export type OtpChannel = 'EMAIL' | 'SMS';

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1').replace(
  /\/$/,
  '',
);
let accessToken: string | null = null;

type ApiError = { message?: string | string[]; field?: string };

async function request<T>(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  const response = await fetch(`${API_URL}${path}`, { ...init, headers, credentials: 'include' });
  const body = (await response.json().catch(() => null)) as T | ApiError | null;
  if (!response.ok) {
    const message =
      body && typeof body === 'object' && 'message' in body ? body.message : undefined;
    throw new Error(Array.isArray(message) ? message.join(', ') : message || 'Request failed');
  }
  return body as T;
}

export function setSellerAccessToken(token: string | null) {
  accessToken = token;
}

export async function sendOtp(channel: OtpChannel, value: string) {
  return request<{ message: string; target: string; expiresInSeconds: number }>(
    '/seller/onboarding/otp/send',
    {
      method: 'POST',
      body: JSON.stringify({ identifier: value, channel, purpose: 'SIGNUP' }),
    },
  );
}

export async function verifyOtp(channel: OtpChannel, value: string, code: string) {
  return request<{ verificationToken: string; expiresInSeconds: number }>(
    '/seller/onboarding/otp/verify',
    {
      method: 'POST',
      body: JSON.stringify({ identifier: value, channel, purpose: 'SIGNUP', code }),
    },
  );
}

export type SellerSubmitPayload = {
  fullName: string;
  legalName: string;
  entityType?: string;
  gstin: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  brandStatus: 'BRAND_OWNER' | 'LICENSED_SELLER';
  brandOwnerName?: string;
  email: string;
  mobile: string;
  password: string;
  emailVerificationToken: string;
  mobileVerificationToken: string;
  termsAccepted: true;
};

export async function submitSellerOnboarding(payload: SellerSubmitPayload) {
  const result = await request<{
    accessToken: string;
    expiresInSeconds: number;
    user: { id: string; fullName: string; email: string; mobile: string };
    vendor: { id: string; status: string; kyc?: { status: string } | null };
  }>('/seller/onboarding/submit', { method: 'POST', body: JSON.stringify(payload) });
  setSellerAccessToken(result.accessToken);
  return result;
}

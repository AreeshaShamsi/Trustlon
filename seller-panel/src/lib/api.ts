export type OtpChannel = 'EMAIL' | 'SMS';

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1').replace(
  /\/$/,
  '',
);
let accessToken: string | null = null;
const activeBrandStorageKey = 'trustlon_active_brand_id';

type ApiError = { message?: string | string[]; field?: string };

async function request<T>(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  if (typeof window !== 'undefined') {
    const storedToken = window.localStorage.getItem('trustlon_access_token');
    if (!accessToken && storedToken) accessToken = storedToken;
    const brandId = window.localStorage.getItem(activeBrandStorageKey);
    if (brandId) headers.set('x-brand-id', brandId);
  }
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
  if (typeof window !== 'undefined') {
    if (token) window.localStorage.setItem('trustlon_access_token', token);
    else window.localStorage.removeItem('trustlon_access_token');
  }
}

export function setActiveBrandId(brandId: string | null) {
  if (typeof window === 'undefined') return;
  if (brandId) window.localStorage.setItem(activeBrandStorageKey, brandId);
  else window.localStorage.removeItem(activeBrandStorageKey);
}

export function getActiveBrandId() {
  return typeof window === 'undefined' ? null : window.localStorage.getItem(activeBrandStorageKey);
}

export type SellerBrand = {
  id: string;
  displayName: string;
  slug: string;
  category: string | null;
  logoUrl: string | null;
  onboardingStatus: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';
  onboardingStep: number;
  onboardingSubmittedAt: string | null;
  onboardingRejectionReason: string | null;
};

export async function getSellerBrands() {
  return request<{ brands: SellerBrand[] }>('/seller/brands');
}

export async function createSellerBrand(input: { name: string; slug: string; category?: string }) {
  return request<{ id: string }>('/seller/brands', { method: 'POST', body: JSON.stringify(input) });
}

export async function getSellerBrand(brandId: string) {
  return request<{
    id: string; name: string; slug: string; category: string | null; logoUrl: string | null;
    status: SellerBrand['onboardingStatus']; onboardingStep: number; rejectionReason: string | null;
    kyc: { pan: string | null; gstin: string | null; trademarkInformation: string | null; ifsc: string | null; bankName: string | null } | null;
  }>(`/seller/brands/${brandId}`);
}

export async function saveSellerBrandStep(brandId: string, input: Record<string, unknown>) {
  return request(`/seller/brands/${brandId}/onboarding`, { method: 'PATCH', body: JSON.stringify(input) });
}

export async function submitSellerBrand(brandId: string) {
  return request(`/seller/brands/${brandId}/submit`, { method: 'POST' });
}

export async function resubmitSellerBrand(brandId: string) {
  return request(`/seller/brands/${brandId}/resubmit`, { method: 'POST' });
}

export async function sendAccountSignupOtp(identifier: string) {
  return request<{ message: string; target: string; expiresInSeconds: number }>('/auth/otp/send', {
    method: 'POST',
    body: JSON.stringify({ identifier, purpose: 'SIGNUP' }),
  });
}

export async function verifyAccountSignupOtp(identifier: string, code: string) {
  return request<{ verificationToken: string; expiresInSeconds: number }>('/auth/otp/verify', {
    method: 'POST',
    body: JSON.stringify({ identifier, purpose: 'SIGNUP', code }),
  });
}

export async function validateAccountSignup(input: {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  acceptTerms: true;
}) {
  return request<{ valid: true }>('/auth/signup/validate', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function createSellerAccount(input: {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  acceptTerms: true;
}) {
  const result = await request<{
    accessToken: string;
    expiresInSeconds: number;
    user: { id: string; fullName: string; email: string; mobile: string };
  }>('/seller/auth/signup', { method: 'POST', body: JSON.stringify(input) });
  setSellerAccessToken(result.accessToken);
  return result;
}

export async function checkSellerAvailability(input: {
  email: string;
  mobile: string;
  gstin: string;
}) {
  return request<{
    emailAvailable: boolean;
    mobileAvailable: boolean;
    gstinAvailable: boolean;
  }>('/seller/onboarding/check-availability', {
    method: 'POST',
    body: JSON.stringify({
      email: input.email.trim().toLowerCase(),
      mobile: input.mobile.trim(),
      gstin: input.gstin.trim().toUpperCase(),
    }),
  });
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

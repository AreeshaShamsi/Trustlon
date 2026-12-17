export type MockSellerAccount = {
  id: string;
  fullName: string;
  mobile: string;
  createdAt: string;
  emailVerified: true;
  mobileVerified: true;
};

type RegistrationInput = Omit<MockSellerAccount, 'id' | 'createdAt' | 'emailVerified' | 'mobileVerified'> & {
  password: string;
};

const storageKey = 'trustlon_mock_seller_accounts';

export async function registerMockSeller(input: RegistrationInput): Promise<MockSellerAccount> {
  const account: MockSellerAccount = {
    id: `mock-seller-${Date.now()}`,
    fullName: input.fullName.trim(),
    mobile: input.mobile,
    createdAt: new Date().toISOString(),
    emailVerified: true,
    mobileVerified: true,
  };
  const stored = typeof window === 'undefined' ? [] : readStoredAccounts();
  window.localStorage.setItem(storageKey, JSON.stringify([...stored, account]));
  return account;
}

function readStoredAccounts(): MockSellerAccount[] {
  try {
    const raw = window.localStorage.getItem(storageKey);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed as MockSellerAccount[] : [];
  } catch {
    return [];
  }
}

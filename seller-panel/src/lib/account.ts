export const accountSteps = [
  { key: 'kyc', label: 'Upload KYC documents', href: '/dashboard/account/kyc' },
  { key: 'bank', label: 'Add bank account', href: '/dashboard/account/bank' },
  { key: 'channels', label: 'Set channels and pricing', href: '/dashboard/account/channels' },
  { key: 'warehouse', label: 'Add warehouse', href: '/dashboard/account/warehouse' },
  { key: 'catalog-setup', label: 'Upload product catalog', href: '/dashboard/account/catalog-setup' },
] as const;
export const accountStorageKey = 'trustlon_account_progress';
export function completedAccountCount(value: string[]) { return value.filter((key) => accountSteps.some((step) => step.key === key)).length + 1; }

import {
  GSTIN_PATTERN,
  MOBILE_PATTERN,
  PAN_PATTERN,
  PINCODE_PATTERN,
} from '@trustlon/shared/validators';

export const gstStates: Record<string, string> = {
  '01': 'Jammu and Kashmir',
  '02': 'Himachal Pradesh',
  '03': 'Punjab',
  '04': 'Chandigarh',
  '05': 'Uttarakhand',
  '06': 'Haryana',
  '07': 'Delhi',
  '08': 'Rajasthan',
  '09': 'Uttar Pradesh',
  '10': 'Bihar',
  '11': 'Sikkim',
  '12': 'Arunachal Pradesh',
  '13': 'Nagaland',
  '14': 'Manipur',
  '15': 'Mizoram',
  '16': 'Tripura',
  '17': 'Meghalaya',
  '18': 'Assam',
  '19': 'West Bengal',
  '20': 'Jharkhand',
  '21': 'Odisha',
  '22': 'Chhattisgarh',
  '23': 'Madhya Pradesh',
  '24': 'Gujarat',
  '25': 'Daman and Diu',
  '26': 'Dadra and Nagar Haveli and Daman and Diu',
  '27': 'Maharashtra',
  '28': 'Andhra Pradesh (old code)',
  '29': 'Karnataka',
  '30': 'Goa',
  '31': 'Lakshadweep',
  '32': 'Kerala',
  '33': 'Tamil Nadu',
  '34': 'Puducherry',
  '35': 'Andaman and Nicobar Islands',
  '36': 'Telangana',
  '37': 'Andhra Pradesh',
  '38': 'Ladakh',
};

export const panPattern = PAN_PATTERN;
export const gstinPattern = GSTIN_PATTERN;
export const mobilePattern = MOBILE_PATTERN;
export const pinPattern = PINCODE_PATTERN;

const categoryByPanCode: Record<string, string> = {
  C: 'Company',
  F: 'Firm',
  P: 'Individual (Proprietorship)',
  H: 'HUF',
  A: 'AOP',
  B: 'BOI',
  T: 'Trust',
};

export function getPanCategory(pan: string) {
  return categoryByPanCode[pan[3]] ?? null;
}

export function validatePan(pan: string) {
  if (!panPattern.test(pan)) return 'Enter a valid 10-character PAN, such as ABCDE1234F.';
  if (!getPanCategory(pan))
    return 'The fourth PAN character is unsupported. Use C, F, P, H, A, B or T.';
  return '';
}

export function validateGstin(gstin: string, pan: string) {
  if (!gstinPattern.test(gstin)) return 'Enter a valid 15-character GSTIN.';
  if (!gstStates[gstin.slice(0, 2)])
    return 'The first two GSTIN digits do not match a known state code.';
  if (gstin.slice(2, 12) !== pan)
    return 'This GSTIN belongs to a different PAN. Check both numbers.';
  return '';
}

export function extractPanFromGstin(gstin: string) {
  const normalized = gstin.trim().toUpperCase();
  if (!gstinPattern.test(normalized) || !gstStates[normalized.slice(0, 2)]) return '';
  return normalized.substring(2, 12);
}

export function getGstState(gstin: string) {
  return gstStates[gstin.slice(0, 2)] ?? '';
}

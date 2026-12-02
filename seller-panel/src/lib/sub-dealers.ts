export type SubDealerStatus = 'Active' | 'Pending' | 'Paused' | 'Suspended';
export type VerificationStatus = 'Verified' | 'Pending' | 'Rejected';
export type SubDealer = {
  id: string; business: string; owner: string; mobile: string; email: string; gstin: string;
  gstStatus: VerificationStatus; city: string; state: string; pin: string; skus: number;
  orders: number; sales: number; performance: number; status: SubDealerStatus; registered: string;
  type: 'Authorized dealer' | 'Franchise store'; stock: number; pendingOrders: number; outstanding: number;
};
export type ProfileRequest = { id: string; dealer: string; field: string; oldValue: string; newValue: string; date: string; status: 'Pending' | 'Approved' | 'Rejected' };

export const subDealerSeed: SubDealer[] = [
  { id: 'SD-1001', business: 'Northstar Retail Hub', owner: 'Ananya Rao', mobile: '+91 98765 12001', email: 'ananya@northstar.example', gstin: '29AABCN1234K1Z6', gstStatus: 'Verified', city: 'Bengaluru', state: 'Karnataka', pin: '560001', skus: 84, orders: 1284, sales: 1840000, performance: 94, status: 'Active', registered: '12 Jun 2025', type: 'Authorized dealer', stock: 612, pendingOrders: 18, outstanding: 124000 },
  { id: 'SD-1002', business: 'Bharat Home Store', owner: 'Vikram Shah', mobile: '+91 98111 22002', email: 'vikram@bharathome.example', gstin: '27AABCB2345M1Z3', gstStatus: 'Pending', city: 'Mumbai', state: 'Maharashtra', pin: '400001', skus: 42, orders: 742, sales: 990000, performance: 88, status: 'Pending', registered: '10 Jun 2025', type: 'Franchise store', stock: 208, pendingOrders: 7, outstanding: 68000 },
  { id: 'SD-1003', business: 'Metro Wellness', owner: 'Rohan Mehta', mobile: '+91 99887 33003', email: 'rohan@metrowellness.example', gstin: '07AABCM3456P1Z1', gstStatus: 'Verified', city: 'New Delhi', state: 'Delhi', pin: '110001', skus: 96, orders: 1680, sales: 2370000, performance: 97, status: 'Active', registered: '04 Jun 2025', type: 'Authorized dealer', stock: 740, pendingOrders: 11, outstanding: 98000 },
  { id: 'SD-1004', business: 'Coastal Essentials', owner: 'Meera Nair', mobile: '+91 97654 44004', email: 'meera@coastal.example', gstin: '32AABCC4567Q1Z8', gstStatus: 'Verified', city: 'Kochi', state: 'Kerala', pin: '682001', skus: 31, orders: 418, sales: 520000, performance: 76, status: 'Paused', registered: '28 May 2025', type: 'Franchise store', stock: 94, pendingOrders: 2, outstanding: 34000 },
  { id: 'SD-1005', business: 'Aarav Distribution', owner: 'Aarav Singh', mobile: '+91 96543 55005', email: 'aarav@distribution.example', gstin: '09AABCA5678R1Z5', gstStatus: 'Rejected', city: 'Lucknow', state: 'Uttar Pradesh', pin: '226001', skus: 18, orders: 164, sales: 214000, performance: 62, status: 'Suspended', registered: '18 May 2025', type: 'Authorized dealer', stock: 22, pendingOrders: 0, outstanding: 12000 },
];

export const catalogSeed = [
  { sku: 'TL-SERUM-001', name: 'Hydration serum', mrp: 1299, guardrail: 999 },
  { sku: 'TL-CARE-002', name: 'Everyday care kit', mrp: 1899, guardrail: 1499 },
  { sku: 'TL-BUNDLE-003', name: 'Family value bundle', mrp: 2499, guardrail: 1999 },
  { sku: 'TL-WELL-004', name: 'Travel wellness set', mrp: 1599, guardrail: 1249 },
];

export const profileRequests: ProfileRequest[] = [
  { id: 'PR-402', dealer: 'Bharat Home Store', field: 'Registered address', oldValue: 'Andheri East, Mumbai', newValue: 'Powai, Mumbai', date: '18 Jun 2025', status: 'Pending' },
  { id: 'PR-401', dealer: 'Coastal Essentials', field: 'Store display name', oldValue: 'Coastal Essentials', newValue: 'Coastal Wellness', date: '15 Jun 2025', status: 'Approved' },
  { id: 'PR-399', dealer: 'Aarav Distribution', field: 'Bank account holder', oldValue: 'Aarav Distribution', newValue: 'Aarav Singh', date: '11 Jun 2025', status: 'Rejected' },
];

export function formatINR(value: number) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value); }

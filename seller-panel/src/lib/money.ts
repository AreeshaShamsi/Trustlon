export type SettlementStatus = 'Settled' | 'Pending' | 'On hold';
export type ReconciliationStatus = 'Reconciled' | 'Pending' | 'Discrepancy';
export type PaymentStatus = 'Paid' | 'Pending' | 'Overdue';

export type LedgerRow = { id: string; orderId: string; seller: string; gross: number; commission: number; brandShare: number; sellerPayable: number; date: string; status: SettlementStatus };
export type Payout = { id: string; seller: string; bank: string; amount: number; date: string; method: 'IMPS' | 'NEFT' | 'UPI'; status: SettlementStatus };
export type CodRow = { id: string; orderId: string; seller: string; customer: string; expected: number; collected: number; partner: string; date: string; status: ReconciliationStatus; reason: string; notes: string };
export type Receivable = { id: string; partner: string; invoice: string; invoiceDate: string; dueDate: string; outstanding: number; daysOverdue: number; bucket: '0–30 days' | '31–60 days' | '61–90 days' | 'Above 90 days'; status: PaymentStatus };
export type Invoice = { id: string; partner: string; invoiceDate: string; dueDate: string; amount: number; tax: number; outstanding: number; status: PaymentStatus };
export type CreditNote = { id: string; invoice: string; partner: string; date: string; reason: string; amount: number; status: 'Issued' | 'Draft' };

export const ledger: LedgerRow[] = [
  { id: 'TXN-88421', orderId: 'TL-2026-10482', seller: 'Northstar Retail Hub', gross: 12490, commission: 1249, brandShare: 3747, sellerPayable: 7494, date: '14 Dec 2026', status: 'Pending' },
  { id: 'TXN-88420', orderId: 'TL-2026-10481', seller: 'Metro Wellness', gross: 6840, commission: 684, brandShare: 2052, sellerPayable: 4104, date: '14 Dec 2026', status: 'Settled' },
  { id: 'TXN-88416', orderId: 'TL-2026-10476', seller: 'Coastal Essentials', gross: 3450, commission: 345, brandShare: 1035, sellerPayable: 2070, date: '13 Dec 2026', status: 'On hold' },
  { id: 'TXN-88408', orderId: 'TXN-2026-10471', seller: 'Metro Wellness', gross: 5790, commission: 579, brandShare: 1737, sellerPayable: 3474, date: '12 Dec 2026', status: 'Settled' },
];
export const payouts: Payout[] = [
  { id: 'PAY-6612', seller: 'Metro Wellness', bank: 'HDFC ···· 2841', amount: 4104, date: '14 Dec 2026', method: 'IMPS', status: 'Settled' },
  { id: 'PAY-6611', seller: 'Northstar Retail Hub', bank: 'ICICI ···· 9018', amount: 7494, date: '15 Dec 2026', method: 'NEFT', status: 'Pending' },
  { id: 'PAY-6607', seller: 'Coastal Essentials', bank: 'Axis ···· 4420', amount: 2070, date: '13 Dec 2026', method: 'UPI', status: 'On hold' },
];
export const codRows: CodRow[] = [
  { id: 'COD-4201', orderId: 'TL-2026-10479', seller: 'Bharat Home Store', customer: 'Kabir Nair', expected: 21990, collected: 21990, partner: 'Delhivery', date: '14 Dec 2026', status: 'Reconciled', reason: '', notes: 'Remittance matched.' },
  { id: 'COD-4198', orderId: 'TL-2026-10463', seller: 'Northstar Retail Hub', customer: 'Ananya Rao', expected: 8990, collected: 8490, partner: 'BlueDart', date: '13 Dec 2026', status: 'Discrepancy', reason: '₹500 shortage reported by carrier', notes: '' },
  { id: 'COD-4193', orderId: 'TL-2026-10451', seller: 'Metro Wellness', customer: 'Rohan Mehta', expected: 5790, collected: 0, partner: 'Ecom Express', date: '12 Dec 2026', status: 'Pending', reason: 'Awaiting remittance file', notes: '' },
];
export const receivables: Receivable[] = [
  { id: 'REC-101', partner: 'Bharat Home Store', invoice: 'INV-2026-1181', invoiceDate: '01 Dec 2026', dueDate: '31 Dec 2026', outstanding: 18900, daysOverdue: 0, bucket: '0–30 days', status: 'Pending' },
  { id: 'REC-098', partner: 'Northstar Retail Hub', invoice: 'INV-2026-1168', invoiceDate: '15 Nov 2026', dueDate: '15 Dec 2026', outstanding: 42500, daysOverdue: 0, bucket: '0–30 days', status: 'Pending' },
  { id: 'REC-091', partner: 'Coastal Essentials', invoice: 'INV-2026-1104', invoiceDate: '01 Oct 2026', dueDate: '31 Oct 2026', outstanding: 28750, daysOverdue: 45, bucket: '31–60 days', status: 'Overdue' },
  { id: 'REC-076', partner: 'Aarav Distribution', invoice: 'INV-2026-0981', invoiceDate: '15 Aug 2026', dueDate: '14 Sep 2026', outstanding: 76200, daysOverdue: 92, bucket: 'Above 90 days', status: 'Overdue' },
];
export const invoices: Invoice[] = [
  { id: 'INV-2026-1181', partner: 'Bharat Home Store', invoiceDate: '01 Dec 2026', dueDate: '31 Dec 2026', amount: 21000, tax: 2100, outstanding: 18900, status: 'Pending' },
  { id: 'INV-2026-1168', partner: 'Northstar Retail Hub', invoiceDate: '15 Nov 2026', dueDate: '15 Dec 2026', amount: 50000, tax: 5000, outstanding: 42500, status: 'Overdue' },
  { id: 'INV-2026-1104', partner: 'Coastal Essentials', invoiceDate: '01 Oct 2026', dueDate: '31 Oct 2026', amount: 28750, tax: 2875, outstanding: 0, status: 'Paid' },
];
export const creditNotes: CreditNote[] = [
  { id: 'CN-2026-041', invoice: 'INV-2026-1104', partner: 'Coastal Essentials', date: '05 Dec 2026', reason: 'Approved return adjustment', amount: 1250, status: 'Issued' },
  { id: 'CN-2026-037', invoice: 'INV-2026-0981', partner: 'Aarav Distribution', date: '28 Nov 2026', reason: 'Pricing correction', amount: 3200, status: 'Issued' },
];
export const money = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);

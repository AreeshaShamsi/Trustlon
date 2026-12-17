export type PartnerStatus = 'Active' | 'Inactive' | 'Suspended' | 'Pending verification';
export type ReviewStatus = 'Pending' | 'Approved' | 'Rejected';
export type PartnerType = 'Dealer' | 'Franchise' | 'B2B' | 'Affiliate';
export type Partner = { id: string; name: string; business: string; type: PartnerType; email: string; mobile: string; registered: string; status: PartnerStatus; score: number; orders: number };
export type Application = Omit<Partner, 'status'> & { status: ReviewStatus; applicationId: string; applied: string; reviewNote: string };
export type ProfileRequest = { id: string; partner: string; field: string; oldValue: string; newValue: string; date: string; status: ReviewStatus; reviewer: string };
export type Scorecard = Partner & { acceptance: number; fulfillment: number; cancellation: number; delivery: number; returns: number; rating: number };

export const applications: Application[] = [
  { id: 'PN-2041', applicationId: 'APP-2026-041', name: 'Meera Nair', business: 'Coastal Essentials', type: 'Dealer', email: 'meera@coastal.example', mobile: '+91 97654 44004', registered: '14 Dec 2026', applied: '14 Dec 2026, 09:42', status: 'Pending', score: 0, orders: 0, reviewNote: 'GST certificate uploaded; bank proof pending' },
  { id: 'PN-2039', applicationId: 'APP-2026-039', name: 'Sahil Verma', business: 'Verma Lifestyle', type: 'Franchise', email: 'sahil@vermalifestyle.example', mobile: '+91 98765 88009', registered: '13 Dec 2026', applied: '13 Dec 2026, 16:20', status: 'Approved', score: 82, orders: 0, reviewNote: 'Approved by Neha Kulkarni' },
  { id: 'PN-2037', applicationId: 'APP-2026-037', name: 'Ishita Das', business: 'Eastline Traders', type: 'B2B', email: 'ishita@eastline.example', mobile: '+91 98310 77110', registered: '12 Dec 2026', applied: '12 Dec 2026, 11:08', status: 'Rejected', score: 0, orders: 0, reviewNote: 'PAN details did not match submitted GSTIN' },
  { id: 'PN-2032', applicationId: 'APP-2026-032', name: 'Kabir Nair', business: 'Nair Distribution', type: 'Dealer', email: 'kabir@nairdistribution.example', mobile: '+91 99887 22011', registered: '11 Dec 2026', applied: '11 Dec 2026, 14:55', status: 'Pending', score: 0, orders: 0, reviewNote: 'Awaiting address verification' },
];

export const partners: Partner[] = [
  { id: 'PN-1988', name: 'Ananya Rao', business: 'Northstar Retail Hub', type: 'Dealer', email: 'ananya@northstar.example', mobile: '+91 98765 12001', registered: '12 Jun 2025', status: 'Active', score: 94, orders: 1284 },
  { id: 'PN-1934', name: 'Vikram Shah', business: 'Bharat Home Store', type: 'Franchise', email: 'vikram@bharathome.example', mobile: '+91 98111 22002', registered: '10 Jun 2025', status: 'Pending verification', score: 78, orders: 742 },
  { id: 'PN-1887', name: 'Rohan Mehta', business: 'Metro Wellness', type: 'Dealer', email: 'rohan@metrowellness.example', mobile: '+91 99887 33003', registered: '04 Jun 2025', status: 'Active', score: 97, orders: 1680 },
  { id: 'PN-1804', name: 'Aarav Singh', business: 'Aarav Distribution', type: 'B2B', email: 'aarav@distribution.example', mobile: '+91 96543 55005', registered: '18 May 2025', status: 'Suspended', score: 62, orders: 164 },
  { id: 'PN-1762', name: 'Diya Iyer', business: 'Iyer Affiliates', type: 'Affiliate', email: 'diya@iyeraffiliates.example', mobile: '+91 97654 66006', registered: '04 May 2025', status: 'Inactive', score: 71, orders: 309 },
];

export const profileRequests: ProfileRequest[] = [
  { id: 'PCR-621', partner: 'Northstar Retail Hub', field: 'Registered mobile', oldValue: '+91 98765 12001', newValue: '+91 98765 12099', date: '14 Dec 2026', status: 'Pending', reviewer: 'Unassigned' },
  { id: 'PCR-618', partner: 'Bharat Home Store', field: 'Business address', oldValue: 'Mumbai, Maharashtra', newValue: 'Pune, Maharashtra', date: '13 Dec 2026', status: 'Approved', reviewer: 'Arjun Menon' },
  { id: 'PCR-614', partner: 'Metro Wellness', field: 'Settlement email', oldValue: 'rohan@metrowellness.example', newValue: 'finance@metrowellness.example', date: '12 Dec 2026', status: 'Rejected', reviewer: 'Neha Kulkarni' },
];

export const scorecards: Scorecard[] = partners.map((partner) => ({ ...partner, acceptance: partner.score > 90 ? 98 : partner.score > 75 ? 91 : 76, fulfillment: partner.score > 90 ? 96 : partner.score > 75 ? 88 : 69, cancellation: partner.score > 90 ? 1.2 : partner.score > 75 ? 3.4 : 8.1, delivery: partner.score > 90 ? 95 : partner.score > 75 ? 86 : 65, returns: partner.score > 90 ? 2.1 : partner.score > 75 ? 3.8 : 7.4, rating: partner.score > 90 ? 4.8 : partner.score > 75 ? 4.3 : 3.7 }));

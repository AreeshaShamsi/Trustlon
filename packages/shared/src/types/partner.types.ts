import type { Address } from './address.types.js';

export type PartnerType = 'dealer' | 'franchise' | 'b2b' | 'affiliate';
export type PartnerStatus = 'pending' | 'active' | 'paused' | 'suspended';
export interface Partner { id: string; name: string; type: PartnerType; status: PartnerStatus; email?: string; mobile?: string; address?: Address; }
export type SubDealerStatus = 'Active' | 'Pending' | 'Paused' | 'Suspended';
export type VerificationStatus = 'Verified' | 'Pending' | 'Rejected';
export interface SubDealer {
  id: string; business: string; owner: string; mobile: string; email: string; gstin: string;
  gstStatus: VerificationStatus; city: string; state: string; pin: string; skus: number;
  orders: number; sales: number; performance: number; status: SubDealerStatus; registered: string;
  type: 'Authorized dealer' | 'Franchise store'; stock: number; pendingOrders: number; outstanding: number;
}
export interface ProfileRequest { id: string; dealer: string; field: string; oldValue: string; newValue: string; date: string; status: 'Pending' | 'Approved' | 'Rejected'; }

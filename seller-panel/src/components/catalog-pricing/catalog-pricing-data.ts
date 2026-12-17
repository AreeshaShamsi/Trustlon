export type PricingStatus = 'Active' | 'Draft' | 'Needs review' | 'Expired';
export type PriceListType = 'Standard' | 'Custom' | 'Promotional';
export type PartnerType = 'Dealer' | 'Franchise' | 'B2B';

export interface PriceList {
  id: string;
  name: string;
  description: string;
  type: PriceListType;
  partnerType: PartnerType;
  assignedPartners: number;
  assignedPartnerNames: string[];
  currency: 'INR';
  validFrom: string;
  validUntil: string;
  status: PricingStatus;
  skus: string[];
}

export interface GuardrailRule {
  id: string;
  name: string;
  sku: string;
  product: string;
  category: string;
  dealer: string;
  minPrice: number;
  maxPrice: number;
  minMargin: number;
  maxDiscount: number;
  effectiveFrom: string;
  effectiveUntil: string;
  status: PricingStatus;
}

export interface MoqTier {
  minQty: number;
  maxQty: number | null;
  price: number;
}

export interface MoqSlab {
  id: string;
  product: string;
  sku: string;
  category: string;
  partnerGroup: string;
  basePrice: number;
  tiers: MoqTier[];
  effectiveFrom: string;
  effectiveUntil: string;
  status: PricingStatus;
}

export type CommissionType = 'Percentage' | 'Fixed amount';

export interface CommissionRule {
  id: string;
  product: string;
  sku: string;
  category: string;
  affiliate: string;
  override: boolean;
  type: CommissionType;
  value: number;
  maxCommission: number;
  effectiveFrom: string;
  effectiveUntil: string;
  status: PricingStatus;
  samplePrice: number;
}

export const catalogPricingProducts = [
  { label: 'AeroClean Air Purifier', sku: 'AC-AP-2401', category: 'Home Appliances', price: 12999 },
  { label: 'Luma 5G Smartphone', sku: 'LU-5G-128', category: 'Electronics', price: 24999 },
  { label: 'PureSip Steel Bottle', sku: 'PS-ST-1000', category: 'Home & Kitchen', price: 899 },
  { label: 'FlexRun Walking Shoes', sku: 'FR-WK-042', category: 'Sports & Fitness', price: 2199 },
];

export const catalogPricingPartners = ['North Star Dealers', 'Central India Dealers', 'Premium Franchise Network', 'B2B Institutional Buyers'];

export const initialPriceLists: PriceList[] = [
  { id: 'PL-2026-001', name: 'Standard Dealer List', description: 'Default dealer pricing for domestic channels.', type: 'Standard', partnerType: 'Dealer', assignedPartners: 42, assignedPartnerNames: ['North Star Dealers', 'Central India Dealers'], currency: 'INR', validFrom: '2026-01-01', validUntil: '2026-12-31', status: 'Active', skus: ['AC-AP-2401', 'LU-5G-128'] },
  { id: 'PL-2026-014', name: 'Q4 Franchise Promotion', description: 'Seasonal pricing for franchise stores.', type: 'Promotional', partnerType: 'Franchise', assignedPartners: 18, assignedPartnerNames: ['Premium Franchise Network'], currency: 'INR', validFrom: '2026-10-01', validUntil: '2026-12-31', status: 'Active', skus: ['PS-ST-1000', 'FR-WK-042'] },
  { id: 'PL-2026-022', name: 'Institutional B2B Custom', description: 'Negotiated rates for institutional buyers.', type: 'Custom', partnerType: 'B2B', assignedPartners: 9, assignedPartnerNames: ['B2B Institutional Buyers'], currency: 'INR', validFrom: '2026-04-01', validUntil: '2027-03-31', status: 'Draft', skus: ['AC-AP-2401'] },
];

export const initialGuardrails: GuardrailRule[] = [
  { id: 'GR-001', name: 'Air Purifier Floor Price', sku: 'AC-AP-2401', product: 'AeroClean Air Purifier', category: 'Home Appliances', dealer: 'North Star Dealers', minPrice: 10999, maxPrice: 13999, minMargin: 12, maxDiscount: 15, effectiveFrom: '2026-01-01', effectiveUntil: '2026-12-31', status: 'Active' },
  { id: 'GR-002', name: 'Smartphone Marketplace Rule', sku: 'LU-5G-128', product: 'Luma 5G Smartphone', category: 'Electronics', dealer: 'Central India Dealers', minPrice: 21999, maxPrice: 24999, minMargin: 10, maxDiscount: 12, effectiveFrom: '2026-05-01', effectiveUntil: '2026-12-31', status: 'Needs review' },
  { id: 'GR-003', name: 'Bottle Seasonal Limit', sku: 'PS-ST-1000', product: 'PureSip Steel Bottle', category: 'Home & Kitchen', dealer: 'All approved dealers', minPrice: 699, maxPrice: 899, minMargin: 8, maxDiscount: 20, effectiveFrom: '2026-07-01', effectiveUntil: '2026-09-30', status: 'Expired' },
];

export const initialMoqSlabs: MoqSlab[] = [
  { id: 'MOQ-001', product: 'AeroClean Air Purifier', sku: 'AC-AP-2401', category: 'Home Appliances', partnerGroup: 'B2B Institutional Buyers', basePrice: 12999, tiers: [{ minQty: 10, maxQty: 49, price: 11999 }, { minQty: 50, maxQty: 99, price: 11499 }, { minQty: 100, maxQty: 499, price: 10999 }, { minQty: 500, maxQty: null, price: 10499 }], effectiveFrom: '2026-01-01', effectiveUntil: '2026-12-31', status: 'Active' },
  { id: 'MOQ-002', product: 'PureSip Steel Bottle', sku: 'PS-ST-1000', category: 'Home & Kitchen', partnerGroup: 'Premium Franchise Network', basePrice: 899, tiers: [{ minQty: 25, maxQty: 99, price: 799 }, { minQty: 100, maxQty: 499, price: 749 }], effectiveFrom: '2026-04-01', effectiveUntil: '2027-03-31', status: 'Active' },
];

export const initialCommissionRules: CommissionRule[] = [
  { id: 'COM-001', product: 'AeroClean Air Purifier', sku: 'AC-AP-2401', category: 'Home Appliances', affiliate: 'Default affiliate rule', override: false, type: 'Percentage', value: 4, maxCommission: 750, effectiveFrom: '2026-01-01', effectiveUntil: '2026-12-31', status: 'Active', samplePrice: 12999 },
  { id: 'COM-002', product: 'Luma 5G Smartphone', sku: 'LU-5G-128', category: 'Electronics', affiliate: 'Tech India Creators', override: true, type: 'Percentage', value: 2.5, maxCommission: 500, effectiveFrom: '2026-06-01', effectiveUntil: '2026-12-31', status: 'Active', samplePrice: 24999 },
  { id: 'COM-003', product: 'PureSip Steel Bottle', sku: 'PS-ST-1000', category: 'Home & Kitchen', affiliate: 'Fitness Partner Group', override: true, type: 'Fixed amount', value: 45, maxCommission: 45, effectiveFrom: '2026-03-01', effectiveUntil: '2026-09-30', status: 'Needs review', samplePrice: 899 },
];

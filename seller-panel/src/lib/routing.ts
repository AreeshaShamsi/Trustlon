export type RankingFactor = { id: string; name: string; description: string; weight: number; enabled: boolean };
export type RoutingStatus = 'Active' | 'Draft';
export type SlaRule = { id: string; name: string; orderType: string; duration: number; unit: 'minutes' | 'hours'; fallback: string; status: RoutingStatus; updated: string };
export type DeliverySlab = { id: string; zone: string; minKm: number; maxKm: number; fee: number; minimumOrder: number; status: RoutingStatus };

export const defaultRankingFactors: RankingFactor[] = [
  { id: 'performance', name: 'Seller performance', description: 'Recent fulfilment and service-level performance', weight: 25, enabled: true },
  { id: 'acceptance', name: 'Acceptance rate', description: 'How consistently the seller accepts routed orders', weight: 15, enabled: true },
  { id: 'fulfillment', name: 'Fulfillment rate', description: 'Orders fulfilled without seller cancellation', weight: 15, enabled: true },
  { id: 'cancellation', name: 'Cancellation rate', description: 'Lower cancellation rates receive a higher score', weight: 10, enabled: true },
  { id: 'delivery', name: 'Delivery performance', description: 'On-time handoff and delivery history', weight: 15, enabled: true },
  { id: 'rating', name: 'Seller rating', description: 'Verified customer and operations rating', weight: 10, enabled: true },
  { id: 'inventory', name: 'Inventory availability', description: 'Availability of the requested SKU at the seller', weight: 10, enabled: true },
];

export const initialSlaRules: SlaRule[] = [
  { id: 'sla-1', name: 'Standard storefront orders', orderType: 'Storefront', duration: 30, unit: 'minutes', fallback: 'Auto-reassign to next ranked seller', status: 'Active', updated: '14 Dec 2026' },
  { id: 'sla-2', name: 'Priority partner orders', orderType: 'Partner priority', duration: 15, unit: 'minutes', fallback: 'Retry once, then escalate to operations', status: 'Active', updated: '12 Dec 2026' },
  { id: 'sla-3', name: 'Large order review', orderType: 'High value (₹50k+)', duration: 2, unit: 'hours', fallback: 'Escalate to operations queue', status: 'Draft', updated: '10 Dec 2026' },
];

export const initialDeliverySlabs: DeliverySlab[] = [
  { id: 'slab-1', zone: 'Local delivery', minKm: 0, maxKm: 5, fee: 49, minimumOrder: 499, status: 'Active' },
  { id: 'slab-2', zone: 'Extended delivery', minKm: 5, maxKm: 10, fee: 79, minimumOrder: 799, status: 'Active' },
  { id: 'slab-3', zone: 'Regional delivery', minKm: 10, maxKm: 20, fee: 129, minimumOrder: 999, status: 'Active' },
  { id: 'slab-4', zone: 'Outer service area', minKm: 20, maxKm: 35, fee: 199, minimumOrder: 1499, status: 'Draft' },
];

export const formatINR = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);

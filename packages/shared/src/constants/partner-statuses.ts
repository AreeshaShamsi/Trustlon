import type { PartnerStatus, PartnerType } from '../types/partner.types.js';
export const PARTNER_STATUSES: readonly PartnerStatus[] = ['pending', 'active', 'paused', 'suspended'];
export const PARTNER_TYPES: readonly PartnerType[] = ['dealer', 'franchise', 'b2b', 'affiliate'];

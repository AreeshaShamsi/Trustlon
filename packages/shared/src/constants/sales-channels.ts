export const SALES_CHANNELS = ['B2C', 'Dealer', 'Franchise', 'B2B', 'Affiliate'] as const;
export type SalesChannel = (typeof SALES_CHANNELS)[number];
export const FULFILMENT_MODES = ['delivery', 'pickup', 'cod', 'installation'] as const;

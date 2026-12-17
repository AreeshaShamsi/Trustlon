export type CatalogStatus = 'Active' | 'Draft' | 'Needs review';

export type CatalogProduct = {
  id: string;
  name: string;
  sku: string;
  brand: string;
  category: string;
  variants: number;
  mrp: number;
  status: CatalogStatus;
  updated: string;
  description: string;
};

export type CatalogCategory = {
  id: string;
  name: string;
  parent: string;
  products: number;
  attributes: string[];
  status: 'Active' | 'Draft';
  updated: string;
};

export type ImportStatus = 'Completed' | 'Processing' | 'Completed with errors' | 'Failed';

export type ImportHistory = {
  id: string;
  fileName: string;
  type: 'Product catalog' | 'Categories' | 'Price list';
  uploadedBy: string;
  date: string;
  total: number;
  successful: number;
  failed: number;
  status: ImportStatus;
};

export const catalogProducts: CatalogProduct[] = [
  { id: 'p-1001', name: 'Hydration Serum', sku: 'TL-SERUM-001', brand: 'Trustlon Skin', category: 'Skin care', variants: 4, mrp: 1299, status: 'Active', updated: '12 Dec 2026', description: 'Hyaluronic acid daily hydration serum' },
  { id: 'p-1002', name: 'Daily Care Kit', sku: 'TL-CARE-002', brand: 'Trustlon Skin', category: 'Gift sets', variants: 2, mrp: 1899, status: 'Active', updated: '11 Dec 2026', description: 'Cleanser, serum and moisturiser set' },
  { id: 'p-1003', name: 'Mineral Sunscreen SPF 50', sku: 'TL-SUN-003', brand: 'Trustlon Skin', category: 'Sun care', variants: 3, mrp: 899, status: 'Needs review', updated: '10 Dec 2026', description: 'Lightweight broad spectrum sunscreen' },
  { id: 'p-1004', name: 'Aloe Face Wash', sku: 'TL-FW-004', brand: 'Pure Daily', category: 'Skin care', variants: 2, mrp: 549, status: 'Active', updated: '09 Dec 2026', description: 'Gentle aloe and green tea face wash' },
  { id: 'p-1005', name: 'Overnight Repair Cream', sku: 'TL-CREAM-005', brand: 'Pure Daily', category: 'Skin care', variants: 2, mrp: 1499, status: 'Draft', updated: '08 Dec 2026', description: 'Barrier-supporting night cream' },
  { id: 'p-1006', name: 'Vitamin C Brightening Drops', sku: 'TL-VITC-006', brand: 'Trustlon Skin', category: 'Skin care', variants: 1, mrp: 1099, status: 'Active', updated: '06 Dec 2026', description: 'Daily antioxidant facial concentrate' },
  { id: 'p-1007', name: 'Travel Essentials Pouch', sku: 'TL-POUCH-007', brand: 'Trustlon Living', category: 'Travel', variants: 5, mrp: 799, status: 'Active', updated: '04 Dec 2026', description: 'Compact organiser for everyday travel' },
  { id: 'p-1008', name: 'Bamboo Bath Towel', sku: 'TL-TOWEL-008', brand: 'Trustlon Living', category: 'Bath', variants: 6, mrp: 1199, status: 'Draft', updated: '02 Dec 2026', description: 'Soft absorbent bamboo cotton towel' },
];

export const categorySeed: CatalogCategory[] = [
  { id: 'cat-1', name: 'Skin care', parent: 'All products', products: 42, attributes: ['Size', 'Concern', 'Skin type'], status: 'Active', updated: '12 Dec 2026' },
  { id: 'cat-2', name: 'Cleansers', parent: 'Skin care', products: 12, attributes: ['Size', 'Skin type'], status: 'Active', updated: '10 Dec 2026' },
  { id: 'cat-3', name: 'Sun care', parent: 'Skin care', products: 8, attributes: ['SPF', 'Size', 'Finish'], status: 'Active', updated: '09 Dec 2026' },
  { id: 'cat-4', name: 'Gift sets', parent: 'All products', products: 6, attributes: ['Contents', 'Occasion'], status: 'Draft', updated: '07 Dec 2026' },
  { id: 'cat-5', name: 'Travel', parent: 'Lifestyle', products: 18, attributes: ['Colour', 'Material'], status: 'Active', updated: '05 Dec 2026' },
  { id: 'cat-6', name: 'Bath', parent: 'Lifestyle', products: 15, attributes: ['Colour', 'Size', 'Material'], status: 'Active', updated: '03 Dec 2026' },
];

export const importHistorySeed: ImportHistory[] = [
  { id: 'imp-1', fileName: 'december-catalog.csv', type: 'Product catalog', uploadedBy: 'Areesha Shamsi', date: '12 Dec 2026, 4:20 PM', total: 248, successful: 241, failed: 7, status: 'Completed with errors' },
  { id: 'imp-2', fileName: 'category-structure.xlsx', type: 'Categories', uploadedBy: 'Areesha Shamsi', date: '10 Dec 2026, 11:05 AM', total: 38, successful: 38, failed: 0, status: 'Completed' },
  { id: 'imp-3', fileName: 'dealer-price-list-nov.csv', type: 'Price list', uploadedBy: 'Rohan Mehta', date: '28 Nov 2026, 6:42 PM', total: 1260, successful: 1260, failed: 0, status: 'Completed' },
];

export const attributeSeed = ['Size', 'Colour', 'Skin type', 'Concern', 'Material', 'SPF', 'Finish', 'Occasion'];

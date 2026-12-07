export interface Product { id: string; sku: string; name: string; mrpPaise: number; active: boolean; }
export interface Inventory { productId: string; available: number; reserved: number; minimum: number; }

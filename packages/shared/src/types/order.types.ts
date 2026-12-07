export type OrderStatus = 'placed' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded';

export interface OrderItem { productId: string; sku: string; name: string; quantity: number; unitPricePaise: number; }
export interface Order { id: string; orderNumber: string; status: OrderStatus; paymentStatus: PaymentStatus; items: OrderItem[]; totalPaise: number; createdAt: string; }

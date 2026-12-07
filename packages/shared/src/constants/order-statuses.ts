import type { OrderStatus, PaymentStatus } from '../types/order.types';
export const ORDER_STATUSES: readonly OrderStatus[] = ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'];
export const PAYMENT_STATUSES: readonly PaymentStatus[] = ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'];

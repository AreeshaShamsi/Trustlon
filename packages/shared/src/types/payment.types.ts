export type SettlementStatus = 'pending' | 'processing' | 'settled' | 'failed';
export interface Payment { id: string; orderId: string; amountPaise: number; status: PaymentStatus; }
export interface Settlement { id: string; partnerId: string; amountPaise: number; status: SettlementStatus; settledAt?: string; }
import type { PaymentStatus } from './order.types.js';

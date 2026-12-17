export type OrderStatus = 'Processing' | 'Packed' | 'Shipped' | 'Delivered' | 'At risk';
export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded';
export type ReturnStatus = 'Pending approval' | 'Approved' | 'Rejected' | 'Refunded';

export type Order = {
  id: string;
  customer: string;
  seller: string;
  orderDate: string;
  payment: PaymentStatus;
  fulfillment: OrderStatus;
  amount: number;
  items: number;
  channel: string;
};

export type Override = {
  id: string;
  orderId: string;
  type: 'Fulfillment status' | 'Seller assignment' | 'Refund status';
  reason: string;
  current: string;
  updated: string;
  admin: string;
  timestamp: string;
};

export type Reassignment = {
  id: string;
  orderId: string;
  previousSeller: string;
  newSeller: string;
  reason: string;
  timestamp: string;
  status: 'Completed' | 'Pending review';
};

export type ReturnRequest = {
  id: string;
  orderId: string;
  customer: string;
  reason: string;
  requestDate: string;
  refundAmount: number;
  status: ReturnStatus;
  refundStatus: 'Not initiated' | 'Queued' | 'Processed';
  items: string;
};

export const orders: Order[] = [
  { id: 'TL-2026-10482', customer: 'Aarav Mehta', seller: 'Northstar Retail Hub', orderDate: '14 Dec 2026, 10:42', payment: 'Paid', fulfillment: 'Processing', amount: 12490, items: 3, channel: 'Storefront' },
  { id: 'TL-2026-10481', customer: 'Priya Sharma', seller: 'Metro Wellness', orderDate: '14 Dec 2026, 09:18', payment: 'Paid', fulfillment: 'Packed', amount: 6840, items: 2, channel: 'Instagram' },
  { id: 'TL-2026-10479', customer: 'Kabir Nair', seller: 'Bharat Home Store', orderDate: '13 Dec 2026, 18:04', payment: 'Pending', fulfillment: 'At risk', amount: 21990, items: 1, channel: 'Storefront' },
  { id: 'TL-2026-10476', customer: 'Diya Iyer', seller: 'Coastal Essentials', orderDate: '13 Dec 2026, 14:31', payment: 'Paid', fulfillment: 'Shipped', amount: 3450, items: 4, channel: 'Partner link' },
  { id: 'TL-2026-10474', customer: 'Rohan Kapoor', seller: 'Northstar Retail Hub', orderDate: '13 Dec 2026, 11:12', payment: 'Refunded', fulfillment: 'Delivered', amount: 8990, items: 2, channel: 'Storefront' },
  { id: 'TL-2026-10471', customer: 'Ananya Rao', seller: 'Metro Wellness', orderDate: '12 Dec 2026, 16:45', payment: 'Paid', fulfillment: 'Delivered', amount: 5790, items: 5, channel: 'Storefront' },
  { id: 'TL-2026-10468', customer: 'Vikram Shah', seller: 'Bharat Home Store', orderDate: '12 Dec 2026, 10:08', payment: 'Paid', fulfillment: 'Shipped', amount: 15750, items: 2, channel: 'WhatsApp' },
];

export const overrides: Override[] = [
  { id: 'OVR-2048', orderId: 'TL-2026-10479', type: 'Seller assignment', reason: 'Seller inventory unavailable', current: 'Bharat Home Store', updated: 'Northstar Retail Hub', admin: 'Neha Kulkarni', timestamp: '13 Dec 2026, 18:22' },
  { id: 'OVR-2047', orderId: 'TL-2026-10471', type: 'Fulfillment status', reason: 'Carrier scan confirmed by operations', current: 'Shipped', updated: 'Delivered', admin: 'Arjun Menon', timestamp: '13 Dec 2026, 09:14' },
  { id: 'OVR-2042', orderId: 'TL-2026-10474', type: 'Refund status', reason: 'Duplicate payment capture', current: 'Paid', updated: 'Refunded', admin: 'Neha Kulkarni', timestamp: '12 Dec 2026, 17:40' },
  { id: 'OVR-2039', orderId: 'TL-2026-10468', type: 'Fulfillment status', reason: 'Manual dispatch confirmation', current: 'Processing', updated: 'Shipped', admin: 'Arjun Menon', timestamp: '12 Dec 2026, 12:06' },
];

export const reassignments: Reassignment[] = [
  { id: 'RAR-881', orderId: 'TL-2026-10479', previousSeller: 'Bharat Home Store', newSeller: 'Northstar Retail Hub', reason: 'Inventory unavailable', timestamp: '13 Dec 2026, 18:21', status: 'Completed' },
  { id: 'RAR-878', orderId: 'TL-2026-10462', previousSeller: 'Coastal Essentials', newSeller: 'Metro Wellness', reason: 'Seller SLA breach', timestamp: '12 Dec 2026, 15:42', status: 'Completed' },
  { id: 'RAR-874', orderId: 'TL-2026-10454', previousSeller: 'Bharat Home Store', newSeller: 'Coastal Essentials', reason: 'Serviceability changed', timestamp: '11 Dec 2026, 11:08', status: 'Pending review' },
  { id: 'RAR-869', orderId: 'TL-2026-10431', previousSeller: 'Metro Wellness', newSeller: 'Northstar Retail Hub', reason: 'Capacity balancing', timestamp: '10 Dec 2026, 16:16', status: 'Completed' },
];

export const returnRequests: ReturnRequest[] = [
  { id: 'RET-511', orderId: 'TL-2026-10474', customer: 'Rohan Kapoor', reason: 'Product damaged in transit', requestDate: '14 Dec 2026', refundAmount: 8990, status: 'Pending approval', refundStatus: 'Not initiated', items: 'Wireless audio set · Qty 1' },
  { id: 'RET-508', orderId: 'TL-2026-10461', customer: 'Meera Nair', reason: 'Wrong variant received', requestDate: '13 Dec 2026', refundAmount: 3450, status: 'Approved', refundStatus: 'Queued', items: 'Everyday skincare kit · Qty 2' },
  { id: 'RET-504', orderId: 'TL-2026-10438', customer: 'Sahil Verma', reason: 'Changed mind', requestDate: '12 Dec 2026', refundAmount: 2190, status: 'Refunded', refundStatus: 'Processed', items: 'Desk lamp · Qty 1' },
  { id: 'RET-499', orderId: 'TL-2026-10422', customer: 'Ishita Das', reason: 'Product not as described', requestDate: '11 Dec 2026', refundAmount: 5790, status: 'Rejected', refundStatus: 'Not initiated', items: 'Travel backpack · Qty 1' },
];

export const formatINR = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);

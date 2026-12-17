import { OrderSuccessPage } from '@/features/orders/OrderSuccessPage';
import { notFound } from 'next/navigation';

export default async function Page({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId)) notFound();
  return <OrderSuccessPage orderId={orderId} />;
}

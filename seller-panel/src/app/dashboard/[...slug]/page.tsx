import { notFound } from 'next/navigation';
import { PlaceholderPage } from '@/components/shell/PlaceholderPage';
import { allNavItems } from '@/lib/nav';

export default async function DashboardRoute({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const pathname = `/dashboard/${slug.join('/')}`;
  if (!allNavItems.some((entry) => entry.href === pathname)) notFound();
  return <PlaceholderPage pathname={pathname} />;
}

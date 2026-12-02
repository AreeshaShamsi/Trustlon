import { Search } from 'lucide-react';
import { findNavItem } from '@/lib/nav';
import { Breadcrumbs } from './Breadcrumbs';

export function PageHeader({ pathname, showBreadcrumbs = true }: { pathname: string; showBreadcrumbs?: boolean }) {
  const item = findNavItem(pathname);
  const showPageBreadcrumbs = showBreadcrumbs && !pathname.startsWith('/dashboard/sub-dealers');
  return <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 lg:flex-row lg:items-end lg:justify-between"><div>{showPageBreadcrumbs && <Breadcrumbs pathname={pathname} />}<h1 className={`${showPageBreadcrumbs ? 'mt-3' : ''} font-heading text-2xl font-semibold tracking-tight text-panel-deep sm:text-3xl`}>{item.label}</h1><p className="mt-2 max-w-2xl text-sm text-muted">{item.description}</p></div><div className="hidden w-full max-w-xs items-center gap-2 rounded-xl border border-border bg-surface px-3 text-sm text-placeholder lg:flex"><Search size={16} aria-hidden="true" /><span>Search workspace</span></div></div>;
}

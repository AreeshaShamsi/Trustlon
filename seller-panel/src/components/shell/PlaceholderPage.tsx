import { PackageOpen } from 'lucide-react';
import { findNavItem } from '@/lib/nav';
import { PageHeader } from './PageHeader';

export function PlaceholderPage({ pathname }: { pathname: string }) {
  const item = findNavItem(pathname);
  return (
    <>
      <PageHeader pathname={pathname} />
      <section className="grid min-h-72 place-items-center rounded-card border border-dashed border-border-strong bg-surface p-8 text-center shadow-card">
        <div className="max-w-md">
          <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary"><PackageOpen size={24} aria-hidden="true" /></div>
          <h2 className="mt-5 font-heading text-xl font-semibold text-panel-deep">{item.label} is ready for your team</h2>
          <p className="mt-2 text-sm leading-6 text-muted">This workspace will hold {(item.description ?? item.label).toLowerCase()}</p>
          <button type="button" disabled className="mt-6 min-h-11 rounded-xl bg-disabled-bg px-5 text-sm font-semibold text-disabled-text">Open workspace</button>
        </div>
      </section>
    </>
  );
}

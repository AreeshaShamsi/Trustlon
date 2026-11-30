import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { findNavItem, parentFor } from '@/lib/nav';
export function Breadcrumbs({ pathname }: { pathname: string }) { const current = findNavItem(pathname); const parent = parentFor(pathname); return <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted"><Link href="/dashboard" className="hover:text-primary">Dashboard</Link>{parent && <><ChevronRight size={13} aria-hidden="true" /><Link href={parent.href} className="max-w-40 truncate hover:text-primary">{parent.label}</Link></>}{current.href !== '/dashboard' && current.href !== parent?.href && <><ChevronRight size={13} aria-hidden="true" /><span className="max-w-48 truncate" aria-current="page">{current.label}</span></>}</nav>; }

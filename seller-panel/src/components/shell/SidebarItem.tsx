'use client';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import type { NavChild, NavItem } from '@/lib/nav';
import { badgeCounts, isNavItemActive } from '@/lib/nav';
import { Badge } from './Badge';

type Item = NavItem | NavChild;
export function SidebarItem({ item, pathname, collapsed = false, child = false, progress, onNavigate, onOpenFlyout }: { item: Item; pathname: string; collapsed?: boolean; child?: boolean; progress?: string; onNavigate?: () => void; onOpenFlyout?: () => void }) {
  const active = isNavItemActive(item, pathname);
  const Icon = 'icon' in item ? item.icon as LucideIcon : undefined;
  const badge = item.badgeKey;
  const classes = `group relative flex ${child ? 'h-9' : collapsed ? 'size-11' : 'h-10'} min-w-0 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-[background-color,color,opacity] duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-panel ${child ? 'ml-3 pl-5 text-[13px]' : ''} ${active ? 'bg-sidebar-active text-on-panel' : 'text-on-panel-muted hover:bg-sidebar-hover hover:text-on-panel'} ${collapsed ? 'justify-center px-2' : ''}`;
  const content = <>{Icon ? <Icon size={20} strokeWidth={1.75} aria-hidden="true" /> : child ? <span className={`size-1.5 shrink-0 rounded-full ${active ? 'bg-accent' : 'bg-current opacity-70'}`} aria-hidden="true" /> : null}<span className={collapsed ? 'sr-only' : 'min-w-0 flex-1 truncate'}>{item.label}</span>{!collapsed && progress && <span className="shrink-0 text-xs font-semibold text-on-panel-muted">{progress}</span>}{!collapsed && badge && <Badge count={badgeCounts[badge]} urgent={badge === 'ordersLate'} label={badge === 'ordersLate' ? '3 late SLA orders' : undefined} />}{collapsed && badge && <span className={`absolute right-0.5 top-0.5 grid min-w-2 place-items-center rounded-pill px-0.5 text-[9px] font-bold ${badge === 'ordersLate' ? 'bg-accent text-on-accent' : 'bg-sidebar-badge text-on-panel'}`} aria-label={`${badgeCounts[badge]} pending approvals`}>{badgeCounts[badge] > 9 ? '9+' : ''}</span>}</>;
  return <Link href={item.href} onClick={(event) => { if (collapsed && onOpenFlyout) { event.preventDefault(); onOpenFlyout(); } else onNavigate?.(); }} onMouseEnter={onOpenFlyout} aria-current={active ? 'page' : undefined} title={collapsed ? item.label : undefined} className={classes}>{active && <span className="absolute left-0 top-1/2 h-[18px] w-[3px] -translate-y-1/2 rounded-pill bg-accent" aria-hidden="true" />}{content}{collapsed && <span role="tooltip" className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg bg-panel-deep px-3 py-2 text-xs font-semibold text-on-panel opacity-0 shadow-xl transition group-hover:opacity-100 group-focus-within:opacity-100">{item.label}</span>}</Link>;
}

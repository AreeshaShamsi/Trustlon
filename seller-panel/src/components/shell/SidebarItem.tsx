'use client';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import type { NavChild, NavItem } from '@/lib/nav';
import { badgeCounts, isNavItemActive } from '@/lib/nav';
import { Badge } from './Badge';

type Item = NavItem | NavChild;
export function SidebarItem({ item, pathname, collapsed = false, child = false, onNavigate, onOpenFlyout, activeOverride }: { item: Item; pathname: string; collapsed?: boolean; child?: boolean; onNavigate?: () => void; onOpenFlyout?: () => void; activeOverride?: boolean }) {
  const active = activeOverride ?? isNavItemActive(item, pathname);
  const Icon = 'icon' in item ? item.icon as LucideIcon : undefined;
  const badge = item.badgeKey;
  const classes = `group relative flex w-full box-border ${child ? 'h-[38px] pl-5 text-[13px]' : collapsed ? 'size-11 justify-center rounded-xl' : 'h-11 rounded-[10px] px-3'} min-w-0 items-center gap-3 text-sm font-medium transition-[background-color,color,opacity] duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-on-panel focus-visible:ring-offset-2 focus-visible:ring-offset-panel ${child ? (active ? 'bg-sidebar-hover font-semibold text-on-panel ring-1 ring-inset ring-sidebar-border' : 'text-sidebar-label hover:bg-sidebar-hover hover:text-on-panel') : (active ? 'bg-sidebar-active font-semibold text-sidebar-on-active ring-1 ring-inset ring-sidebar-border' : 'text-sidebar-label hover:bg-sidebar-hover hover:text-on-panel')} ${collapsed ? 'px-2' : ''}`;
  const badgeView = badge && !collapsed ? <Badge count={badgeCounts[badge]} urgent={badge === 'ordersLate'} label={badge === 'ordersLate' ? '156 orders, 3 late SLA' : `${badgeCounts[badge]} pending approvals`} active={active} /> : null;
  return <Link href={item.href} onClick={(event) => { if (collapsed && onOpenFlyout) { event.preventDefault(); onOpenFlyout(); } else onNavigate?.(); }} onMouseEnter={onOpenFlyout} aria-current={active ? 'page' : undefined} title={collapsed ? item.label : undefined} className={classes}>{Icon ? <Icon size={20} strokeWidth={1.75} className="shrink-0" aria-hidden="true" /> : child ? <span className={`size-1.5 shrink-0 rounded-full ${active ? 'bg-on-panel' : 'bg-current opacity-70'}`} aria-hidden="true" /> : null}<span className={collapsed ? 'sr-only' : 'min-w-0 flex-1 truncate'}>{item.label}</span>{badgeView}{collapsed && badge && <span className={`absolute right-0.5 top-0.5 grid min-w-2 place-items-center rounded-pill px-0.5 text-[9px] font-bold border-2 border-panel ${badge === 'ordersLate' ? 'bg-warning text-text' : 'bg-on-panel text-panel'}`} aria-label={`${badgeCounts[badge]} pending approvals`}>{badgeCounts[badge] > 9 ? '9+' : ''}</span>}{collapsed && <span role="tooltip" className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-sidebar-border bg-panel-deep px-3 py-2 text-xs font-semibold text-on-panel opacity-0 shadow-card transition group-hover:opacity-100 group-focus-within:opacity-100">{item.label}</span>}</Link>;
}

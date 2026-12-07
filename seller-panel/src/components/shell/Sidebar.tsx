'use client';
/* eslint-disable react-hooks/set-state-in-effect */
import { Menu } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { getVisibleNav, parentFor } from '@/lib/nav';
import { SidebarGroup } from './SidebarGroup';
import { SidebarItem } from './SidebarItem';

export function Sidebar({ onCollapsedChange }: { onCollapsedChange?: (collapsed: boolean) => void }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<string[]>([]);
  const [flyout, setFlyout] = useState<string | null>(null);
  const toggle = () => setCollapsed((current) => { const next = !current; localStorage.setItem('trustlon-sidebar-collapsed', String(next)); onCollapsedChange?.(next); setFlyout(null); return next; });
  useEffect(() => { const saved = localStorage.getItem('trustlon-sidebar-collapsed'); const value = saved === null ? matchMedia('(min-width: 768px) and (max-width: 1279px)').matches : saved === 'true'; setCollapsed(value); onCollapsedChange?.(value); }, [onCollapsedChange]);
  useEffect(() => { const parent = parentFor(pathname); if (parent) setOpenGroups((current) => current.includes(parent.href) ? current : [...current, parent.href]); }, [pathname]);
  useEffect(() => { const key = (event: KeyboardEvent) => { const target = event.target as HTMLElement; if (event.key === '[' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) { event.preventDefault(); toggle(); } if (event.key === 'Escape') setFlyout(null); }; document.addEventListener('keydown', key); return () => document.removeEventListener('keydown', key); });
  const groups = getVisibleNav();
  return <aside className={`fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col overflow-x-hidden border-r border-sidebar-border sidebar-surface text-on-panel transition-[width] duration-200 ease-in-out motion-reduce:transition-none md:flex ${collapsed ? 'md:w-[72px]' : ''}`}>
    <header className={`flex h-[72px] shrink-0 items-center border-b border-sidebar-border px-4 ${collapsed ? 'justify-center' : 'justify-between'}`}><Logo compact={collapsed} inverse /><button type="button" onClick={toggle} aria-expanded={!collapsed} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="grid size-9 place-items-center rounded-lg text-on-panel-muted hover:bg-sidebar-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-on-panel focus-visible:ring-offset-2 focus-visible:ring-offset-panel"><Menu size={20} /></button></header>
    <nav aria-label="Main" className="sidebar-scroll min-w-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-4"><ul className="grid gap-1">{groups.flatMap((group) => group.items).map((item) => item.children ? <SidebarGroup key={item.href} item={item} pathname={pathname} collapsed={collapsed} open={openGroups.includes(item.href)} onToggle={() => setOpenGroups((current) => current.includes(item.href) ? current.filter((href) => href !== item.href) : [...current, item.href])} flyoutOpen={flyout === item.href} onFlyout={(open) => setFlyout(open ? item.href : null)} /> : <li key={item.href}><SidebarItem item={item} pathname={pathname} collapsed={collapsed} /></li>)}</ul></nav>
    {!collapsed && <footer className="shrink-0 border-t border-sidebar-border px-4 py-3 text-xs text-on-panel-muted">Trustlon Brand panel</footer>}
  </aside>;
}

'use client';
/* eslint-disable react-hooks/set-state-in-effect */
import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { getVisibleNav, parentFor } from '@/lib/nav';
import { SidebarGroup } from './SidebarGroup';
import { SidebarItem } from './SidebarItem';
import { SidebarSearch } from './SidebarSearch';

export function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname(); const ref = useRef<HTMLElement>(null); const [openGroups, setOpenGroups] = useState<string[]>([]); const groups = getVisibleNav();
  useEffect(() => { const parent = parentFor(pathname); if (parent) setOpenGroups((current) => current.includes(parent.href) ? current : [...current, parent.href]); }, [pathname]);
  useEffect(() => { if (!open) return; const key = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); if (event.key === 'Tab') { const items = [...(ref.current?.querySelectorAll<HTMLElement>('a,button') ?? [])]; if (!items.length) return; const first = items[0]; const last = items[items.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); } } }; document.addEventListener('keydown', key); ref.current?.querySelector<HTMLElement>('button')?.focus(); return () => document.removeEventListener('keydown', key); }, [open, onClose]);
  if (!open) return null;
  return <><button type="button" aria-label="Close navigation" onClick={onClose} className="fixed inset-0 z-40 bg-panel/60 md:hidden" /><aside ref={ref} className="fixed inset-y-0 left-0 z-50 flex w-[85vw] max-w-[320px] flex-col overflow-x-hidden border-r border-sidebar-border sidebar-surface p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-on-panel md:hidden" aria-label="Mobile navigation"><div className="flex h-[72px] shrink-0 items-center justify-between"><Logo inverse /><button type="button" onClick={onClose} aria-label="Close navigation" className="grid size-9 place-items-center rounded-lg text-on-panel-muted hover:bg-sidebar-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-on-panel"><X size={20} /></button></div><SidebarSearch collapsed={false} /><nav aria-label="Main" className="sidebar-scroll min-w-0 flex-1 overflow-x-hidden overflow-y-auto"><ul className="grid gap-1">{groups.flatMap((group) => group.items).map((item) => item.children ? <SidebarGroup key={item.href} item={item} pathname={pathname} collapsed={false} open={openGroups.includes(item.href)} onToggle={() => setOpenGroups((current) => current.includes(item.href) ? current.filter((entry) => entry !== item.href) : [...current, item.href])} onNavigate={onClose} flyoutOpen={false} onFlyout={() => undefined} /> : <li key={item.href}><SidebarItem item={item} pathname={pathname} onNavigate={onClose} /></li>)}</ul></nav></aside></>;
}

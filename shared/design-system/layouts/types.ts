import type { LucideIcon } from 'lucide-react';
export type NavRole = string;
export type NavChild = { label: string; href: string; enabled: boolean; roles?: NavRole[]; badgeKey?: string; description?: string };
export type NavItem = { label: string; href: string; icon: LucideIcon; enabled: boolean; roles?: NavRole[]; children?: NavChild[]; badgeKey?: string; urgent?: boolean; description?: string };
export function visibleNav(items: NavItem[], role?: string) { return items.filter((item) => item.enabled && (!item.roles?.length || !role || item.roles.includes(role))).map((item) => ({ ...item, children: item.children?.filter((child) => child.enabled && (!child.roles?.length || !role || child.roles.includes(role))) })); }

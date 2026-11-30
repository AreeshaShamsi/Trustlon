import type { LucideIcon } from 'lucide-react';
import { Boxes, LayoutDashboard, Network, ReceiptText, Route, Settings, Store, UserRound, Wallet } from 'lucide-react';

export type Role = 'brand-admin' | 'ops-admin' | 'finance-admin' | 'catalog-admin';
export type NavItem = { label: string; href: string; icon?: LucideIcon; description: string; children?: NavItem[]; badgeKey?: 'pendingApprovals'; progressKey?: 'accountSetup'; roles?: Role[] };
export const allRoles: Role[] = ['brand-admin', 'ops-admin', 'finance-admin', 'catalog-admin'];

export const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, description: 'Multi-channel GMV across B2C, Dealer, Franchise, B2B and Affiliate.', roles: allRoles },
  { label: 'Master catalog', href: '/dashboard/catalog', icon: Boxes, description: 'B2C MRP, dealer guardrails, B2B MOQ tiers and commission rates.', roles: allRoles },
  { label: 'Partner provisioning and network', href: '/dashboard/partners', icon: Network, description: 'Provision partners and manage the network across every selling channel.', roles: allRoles, children: [
    { label: 'All partners directory', href: '/dashboard/partners', description: 'Filter the directory by Dealer, Franchise, B2B or Affiliate.', roles: allRoles },
    { label: 'Create partner account', href: '/dashboard/partners/create', description: 'A four-step managed provisioning wizard.', roles: allRoles },
    { label: 'Bulk partner onboarding', href: '/dashboard/partners/bulk', description: 'Upload a CSV or Excel file to onboard partners in bulk.', roles: allRoles },
    { label: 'Profile update requests', href: '/dashboard/partners/requests', description: 'Review partner profile changes awaiting approval.', badgeKey: 'pendingApprovals', roles: allRoles },
  ] },
  { label: 'Unified orders and reassignments', href: '/dashboard/orders', icon: ReceiptText, description: 'B2C, hyperlocal, B2B and returns in one operational queue.', roles: allRoles },
  { label: 'Routing and commission rules', href: '/dashboard/routing', icon: Route, description: 'Seller ranking weights, SLA timers and attribution rules.', roles: allRoles },
  { label: 'Storefront and merchandising', href: '/dashboard/storefront', icon: Store, description: 'Banners, collections and policy pages for your storefront.', roles: allRoles },
  { label: 'Finance and split settlements', href: '/dashboard/finance', icon: Wallet, description: 'Split ledger, payouts, COD and B2B credit reconciliation.', roles: allRoles },
  { label: 'Settings and RBAC', href: '/dashboard/settings', icon: Settings, description: 'Internal team roles, API keys and audit logs.', roles: allRoles },
  { label: 'Account', href: '/dashboard/account', icon: UserRound, description: 'Complete your account setup and review verified business details.', progressKey: 'accountSetup', roles: allRoles, children: [
    { label: 'Account overview', href: '/dashboard/account', description: 'Setup progress and verified business profile.', roles: allRoles },
    { label: 'Upload KYC documents', href: '/dashboard/account/kyc', description: 'Upload PAN, GST, incorporation and ownership proofs.', roles: allRoles },
    { label: 'Add bank account', href: '/dashboard/account/bank', description: 'Add settlement banking details and a cancelled cheque.', roles: allRoles },
    { label: 'Set channels and pricing', href: '/dashboard/account/channels', description: 'Choose channels and configure pricing fields.', roles: allRoles },
    { label: 'Add warehouse', href: '/dashboard/account/warehouse', description: 'Add a dispatch location and fulfilment preferences.', roles: allRoles },
    { label: 'Upload product catalog', href: '/dashboard/account/catalog-setup', description: 'Upload a CSV catalog and continue to Master catalog.', roles: allRoles },
  ] },
];

export const pendingApprovals = 7;
export const allNavItems = navItems.flatMap((item) => [item, ...(item.children ?? [])]);
export function findNavItem(pathname: string) { return allNavItems.filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`)).sort((a, b) => b.href.length - a.href.length)[0] ?? navItems[0]; }
export function isNavItemActive(item: NavItem, pathname: string) { return pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`)); }
export function parentFor(pathname: string) { return navItems.find((item) => item.children?.some((child) => isNavItemActive(child, pathname))); }

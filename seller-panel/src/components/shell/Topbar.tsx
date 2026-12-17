'use client';
import { Bell, ChevronDown, CircleHelp, Menu, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getVisibleNav } from '@/lib/nav';
import { Logo } from '@/components/Logo';
import type { SellerBrand } from '@/lib/api';

export function Topbar({
  onMenu,
  brandName,
  role,
  onSignOut,
  brands = [],
  activeBrandId,
  onBrandChange,
}: {
  onMenu: () => void;
  brandName: string;
  role: string;
  onSignOut: () => void;
  brands?: SellerBrand[];
  activeBrandId?: string | null;
  onBrandChange?: (brand: SellerBrand) => void;
}) {
  const router = useRouter();
  const [palette, setPalette] = useState(false);
  const [query, setQuery] = useState('');
  const [userOpen, setUserOpen] = useState(false);
  const entries = useMemo(
    () =>
      getVisibleNav()
        .flatMap((group) => group.items.flatMap((item) => [item, ...(item.children ?? [])]))
        .filter((item) => item.label.toLowerCase().includes(query.toLowerCase())),
    [query],
  );
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPalette(true);
      }
      if (event.key === 'Escape') {
        setPalette(false);
        setUserOpen(false);
      }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);
  const go = (href: string) => {
    setPalette(false);
    setQuery('');
    router.push(href);
  };
  return (
    <header className="sticky top-0 z-20 h-[72px] border-b border-border bg-surface px-4 sm:px-6 lg:px-8">
      <div className="flex h-full items-center gap-3">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open navigation"
          className="grid size-11 place-items-center rounded-xl text-primary hover:bg-primary-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-focus md:hidden"
        >
          <Menu size={20} />
        </button>
        <div className="md:hidden">
          <Logo />
        </div>
        <div className="hidden w-full max-w-[480px] md:block">
          <button
            type="button"
            onClick={() => setPalette(true)}
            className="flex h-11 w-full items-center gap-3 rounded-xl border border-border bg-bg px-3 text-left text-sm text-placeholder hover:border-border-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <Search size={18} />
            <span className="flex-1">Search partners, products, orders...</span>
            <kbd className="rounded-md border border-border bg-surface px-2 py-1 text-[10px] font-semibold text-muted">
              Ctrl K
            </kbd>
          </button>
        </div>
        {brands.length > 0 && (
          <select
            aria-label="Active brand"
            value={activeBrandId ?? brands[0]?.id ?? ''}
            onChange={(event) => {
              if (event.target.value === '__add__') {
                router.push('/dashboard/brands/new');
                return;
              }
              const brand = brands.find((entry) => entry.id === event.target.value);
              if (brand) onBrandChange?.(brand);
            }}
            className="hidden h-11 max-w-56 rounded-xl border border-border bg-surface px-3 text-sm font-semibold text-text outline-none focus:border-focus focus:ring-4 focus:ring-focus/20 lg:block"
          >
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.displayName} · {brand.onboardingStatus}
              </option>
            ))}
            <option value="__add__">+ Add new brand</option>
          </select>
        )}
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            aria-label="Notifications, 12 unread"
            className="relative grid size-11 place-items-center rounded-xl text-primary hover:bg-primary-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <Bell size={19} />
            <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-pill bg-error px-1 text-[10px] font-bold text-on-primary">
              12
            </span>
          </button>
          <button
            type="button"
            aria-label="Help"
            className="hidden size-11 place-items-center rounded-xl text-primary hover:bg-primary-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:grid"
          >
            <CircleHelp size={19} />
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setUserOpen((value) => !value)}
              aria-expanded={userOpen}
              aria-label="Open user menu"
              className="flex min-h-11 items-center gap-2 rounded-xl px-2 hover:bg-primary-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <span className="grid size-10 place-items-center rounded-full bg-primary text-sm font-semibold text-on-primary">
                {brandName.charAt(0).toUpperCase()}
              </span>
              <span className="hidden min-w-0 text-left lg:block">
                <span className="block max-w-32 truncate text-sm font-semibold text-text">
                  {brandName}
                </span>
                <span className="block text-xs text-muted">{role}</span>
              </span>
              <ChevronDown
                size={16}
                className={`hidden text-muted transition-transform lg:block ${userOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {userOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-border bg-surface p-2 shadow-card">
                <button
                  type="button"
                  onClick={() => go('/dashboard/settings/account-setup')}
                  className="min-h-11 w-full rounded-lg px-3 text-left text-sm text-text hover:bg-primary-soft"
                >
                  Account setup
                </button>
                <button
                  type="button"
                  onClick={() => go('/dashboard/settings/profile')}
                  className="min-h-11 w-full rounded-lg px-3 text-left text-sm text-text hover:bg-primary-soft"
                >
                  Profile
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="min-h-11 w-full rounded-lg px-3 text-left text-sm font-semibold text-error hover:bg-error-soft"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {palette && (
        <div
          className="fixed inset-0 z-[80] grid place-items-start bg-text/30 px-4 pt-[12vh]"
          onMouseDown={() => setPalette(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search navigation"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-surface shadow-card"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-border px-4">
              <Search size={18} className="text-muted" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && entries[0]) go(entries[0].href);
                }}
                placeholder="Search partners, products, orders..."
                className="h-14 min-w-0 flex-1 bg-transparent text-text outline-none placeholder:text-placeholder"
              />
              <button
                type="button"
                onClick={() => setPalette(false)}
                aria-label="Close search"
                className="grid size-9 place-items-center rounded-lg text-muted hover:bg-primary-soft"
              >
                <X size={17} />
              </button>
            </div>
            <ul className="max-h-80 overflow-auto p-2">
              {entries.map((entry) => (
                <li key={entry.href}>
                  <button
                    type="button"
                    onClick={() => go(entry.href)}
                    className="min-h-11 w-full rounded-lg px-3 text-left text-sm text-text hover:bg-primary-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    {entry.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </header>
  );
}

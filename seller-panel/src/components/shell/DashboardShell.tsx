'use client';
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { MobileDrawer } from './MobileDrawer';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { getActiveBrandId, getSellerBrands, setActiveBrandId, type SellerBrand } from '@/lib/api';

type Session = { legalName?: string; brandStatus?: string; mock?: boolean };
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const [brands, setBrands] = useState<SellerBrand[]>([]);
  const [activeBrandId, setActiveBrandIdState] = useState<string | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem('trustlon_session');
      if (!raw) {
        window.location.replace('/');
        return;
      }
      setSession(JSON.parse(raw) as Session);
    } catch {
      window.location.replace('/');
    } finally {
      setReady(true);
    }
  }, []);
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (!ready || !session) return;
    if (session.mock) {
      setBrands([]);
      return;
    }
    getSellerBrands()
      .then((result) => {
        setBrands(result.brands);
        const stored = getActiveBrandId();
        const active = result.brands.find((brand) => brand.id === stored) ?? result.brands[0];
        if (!active) {
          if (pathname !== '/dashboard/brands/onboarding' && pathname !== '/dashboard/brands/new') router.replace('/dashboard/brands/onboarding');
          return;
        }
        setActiveBrandIdState(active.id);
        setActiveBrandId(active.id);
        if (pathname === '/dashboard' && active.onboardingStatus !== 'APPROVED') router.replace('/dashboard/brands/onboarding');
      })
      .catch(() => setBrands([]));
  }, [ready, session, pathname, router]);
  const signOut = () => {
    localStorage.removeItem('trustlon_session');
    localStorage.removeItem('trustlon_access_token');
    setActiveBrandId(null);
    window.location.replace('/');
  };
  if (!ready || !session)
    return (
      <main className="grid min-h-screen place-items-center bg-bg text-sm text-muted">
        Loading your dashboard…
      </main>
    );
  const brandName = session.legalName || 'Trustlon brand';
  const activeBrand = brands.find((brand) => brand.id === activeBrandId);
  return (
    <>
      <a
        href="#main-content"
        className="fixed left-3 top-3 z-[60] -translate-y-20 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-on-accent transition focus:translate-y-0"
      >
        Skip to content
      </a>
      <Sidebar
        onCollapsedChange={setSidebarCollapsed}
      />
      <MobileDrawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <div className={`min-h-screen transition-[padding] duration-200 motion-reduce:transition-none ${sidebarCollapsed ? 'md:pl-[72px]' : 'md:pl-[264px]'}`}>
        <Topbar onMenu={() => setMobileOpen(true)} brandName={activeBrand?.displayName ?? brandName} role={activeBrand?.onboardingStatus ?? session.brandStatus ?? 'Brand admin'} onSignOut={signOut} brands={brands} activeBrandId={activeBrandId} onBrandChange={(brand) => { setActiveBrandIdState(brand.id); setActiveBrandId(brand.id); router.refresh(); }} />
        <main
          id="main-content"
          className="box-border min-w-0 w-full px-6 py-7 lg:py-10"
        >
          {children}
        </main>
      </div>
    </>
  );
}

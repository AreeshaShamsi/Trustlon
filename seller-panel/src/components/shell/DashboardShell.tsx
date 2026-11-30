'use client';
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MobileDrawer } from './MobileDrawer';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

type Session = { legalName?: string; brandStatus?: string };
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const pathname = usePathname();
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
  const signOut = () => {
    localStorage.removeItem('trustlon_session');
    window.location.replace('/');
  };
  if (!ready || !session)
    return (
      <main className="grid min-h-screen place-items-center bg-bg text-sm text-muted">
        Loading your dashboard…
      </main>
    );
  const brandName = session.legalName || 'Trustlon brand';
  return (
    <>
      <a
        href="#main-content"
        className="fixed left-3 top-3 z-[60] -translate-y-20 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-on-accent transition focus:translate-y-0"
      >
        Skip to content
      </a>
      <Sidebar
        brandName={brandName}
        role={session.brandStatus || 'Brand admin'}
        onSignOut={signOut}
        onCollapsedChange={setSidebarCollapsed}
      />
      <MobileDrawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        brandName={brandName}
        role={session.brandStatus || 'Brand admin'}
        onSignOut={signOut}
      />
      <div className={`min-h-screen transition-[padding] duration-200 motion-reduce:transition-none ${sidebarCollapsed ? 'md:pl-[72px]' : 'md:pl-[280px]'}`}>
        <Topbar onMenu={() => setMobileOpen(true)} />
        <main
          id="main-content"
          className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 lg:px-10 lg:py-10"
        >
          {children}
        </main>
      </div>
    </>
  );
}

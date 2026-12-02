'use client';
/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Sidebar, MobileDrawer, Topbar } from '@trustlon/ui/shell';
import { visibleNav, type PartnerType } from '@/lib/nav';

export type Session = { partnerName: string; partnerType: PartnerType; storeOpen: boolean };

export function PortalShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem('trustlon_partner_session');
    if (!raw) router.replace('/');
    else setSession(JSON.parse(raw) as Session);
    setReady(true);
  }, [router]);
  useEffect(() => setMobile(false), [pathname]);

  if (!ready || !session) return <main className="grid min-h-screen place-items-center bg-bg text-sm text-muted">Loading portal…</main>;

  const signOut = () => {
    localStorage.removeItem('trustlon_partner_session');
    router.replace('/');
  };
  const items = visibleNav(session.partnerType);

  return <>
    <a href="#main-content" className="fixed left-3 top-3 z-[70] -translate-y-20 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary focus:translate-y-0">Skip to content</a>
    <Sidebar
      items={items}
      pathname={pathname}
      role={session.partnerType}
      counts={{ ordersAwaiting: 3 }}
      onCollapsedChange={setCollapsed}
      footer={<div className="rounded-xl bg-sidebar-hover p-3 text-xs text-on-panel-muted">Need help? <a href="mailto:support@trustlon.in" className="font-semibold text-on-panel underline-offset-2 hover:underline">Contact support</a></div>}
    />
    <MobileDrawer open={mobile} onClose={() => setMobile(false)} items={items} pathname={pathname} role={session.partnerType} counts={{ ordersAwaiting: 3 }} />
    <div className={`min-h-screen transition-[padding] duration-200 ${collapsed ? 'md:pl-[72px]' : 'md:pl-[264px]'}`}>
      <Topbar onMenu={() => setMobile(true)} name={session.partnerName} role={session.partnerType} onSignOut={signOut} />
      <main id="main-content" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">{children}</main>
    </div>
  </>;
}

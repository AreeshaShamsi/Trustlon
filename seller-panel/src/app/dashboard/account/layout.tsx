import { AccountSubnav } from '@/components/account/AccountSubnav';

export default function AccountLayout({ children }: { children: React.ReactNode }) { return <div className="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10"><AccountSubnav /><div className="min-w-0">{children}</div></div>; }

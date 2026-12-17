import { DashboardShell } from '@/components/shell/DashboardShell';
import { Suspense } from 'react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) { return <Suspense fallback={<main className="min-h-screen bg-bg" /> }><DashboardShell>{children}</DashboardShell></Suspense>; }

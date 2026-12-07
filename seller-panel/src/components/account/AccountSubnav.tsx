'use client';
/* eslint-disable react-hooks/set-state-in-effect */
import Link from 'next/link';
import { Check, Circle } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { accountSteps, accountStorageKey } from '@/lib/account';

export function AccountSubnav() { const pathname = usePathname(); const [completed, setCompleted] = useState<string[]>([]); useEffect(() => { const raw = localStorage.getItem(accountStorageKey); if (raw) { try { setCompleted(JSON.parse(raw) as string[]); } catch { setCompleted([]); } } }, [pathname]); return <aside className="mb-8 lg:mb-0"><nav aria-label="Account setup" className="overflow-x-auto lg:sticky lg:top-28 lg:w-56"><ul className="flex min-w-max gap-2 lg:grid lg:min-w-0 lg:gap-1">{[{ key: 'overview', label: 'Account overview', href: '/dashboard/account' }, ...accountSteps].map((step) => { const done = step.key !== 'overview' && completed.includes(step.key); const active = pathname === step.href; return <li key={step.key}><Link href={step.href} aria-current={active ? 'page' : undefined} className={`flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition focus:outline-none focus-visible:ring-3 focus-visible:ring-focus ${active ? 'bg-primary text-on-primary' : 'text-muted hover:bg-primary-soft hover:text-primary'}`}><span className={`grid size-5 shrink-0 place-items-center rounded-full ${done ? 'bg-success text-on-primary' : active ? 'border border-on-primary/50' : 'border border-border-strong'}`}>{done ? <Check size={13} /> : active ? null : <Circle size={8} className="fill-current" />}</span><span className="whitespace-nowrap lg:whitespace-normal">{step.label}</span></Link></li>; })}</ul></nav></aside>; }

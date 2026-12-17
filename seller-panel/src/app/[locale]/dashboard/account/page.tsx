'use client';
/* eslint-disable react-hooks/set-state-in-effect */
import Link from 'next/link';
import { Check, ChevronRight, Circle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { accountSteps, accountStorageKey, completedAccountCount } from '@/lib/account';

type Session = {
  legalName?: string;
  entityCategory?: string | null;
  pan?: string;
  gstin?: string;
  state?: string;
  brandStatus?: string;
};
export default function AccountPage() {
  const [completed, setCompleted] = useState<string[]>([]);
  const [session, setSession] = useState<Session>({});
  useEffect(() => {
    const raw = localStorage.getItem(accountStorageKey);
    if (raw) {
      try {
        setCompleted(JSON.parse(raw) as string[]);
      } catch {
        setCompleted([]);
      }
    }
    const stored = localStorage.getItem('trustlon_session');
    if (stored) setSession(JSON.parse(stored) as Session);
  }, []);
  const count = completedAccountCount(completed);
  return (
    <>
      <PageHeader pathname="/dashboard/account" />
      <div className="mb-6 rounded-2xl border border-border bg-surface p-5">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-semibold text-text">Account setup progress</span>
          <span className="font-semibold text-primary">{count} of 6 complete</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-pill bg-border">
          <span
            className="block h-full rounded-pill bg-success transition-all"
            style={{ width: `${(count / 6) * 100}%` }}
          />
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
        <section className="rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-heading text-xl font-semibold text-panel-deep">
                Setup checklist
              </h2>
              <p className="mt-1 text-sm text-muted">
                Complete the remaining steps before going live.
              </p>
            </div>
            <span className="rounded-pill bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
              {count} of 6 complete
            </span>
          </div>
          <div className="mt-6 grid gap-3">
            <div className="flex min-h-14 items-center gap-3 rounded-xl border border-success bg-success-soft p-4">
              <span className="grid size-7 place-items-center rounded-full bg-success text-on-primary">
                <Check size={15} />
              </span>
              <span className="flex-1 text-sm font-semibold text-text">Create account</span>
              <span className="text-xs font-semibold text-success">Done</span>
            </div>
            {accountSteps.map((step) => {
              const done = completed.includes(step.key);
              return (
                <Link
                  href={step.href}
                  key={step.key}
                  className="flex min-h-14 items-center gap-3 rounded-xl border border-border p-4 text-left transition hover:border-primary"
                >
                  <span
                    className={`grid size-7 place-items-center rounded-full ${done ? 'bg-success text-on-primary' : 'text-border-strong'}`}
                  >
                    {done ? <Check size={15} /> : <Circle size={21} />}
                  </span>
                  <span className="flex-1 text-sm font-semibold text-text">{step.label}</span>
                  <span className={`text-xs font-semibold ${done ? 'text-success' : 'text-muted'}`}>
                    {done ? 'Done' : 'Pending'}
                  </span>
                  <ChevronRight size={17} className="text-muted" />
                </Link>
              );
            })}
          </div>
        </section>
        <section className="rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
          <h2 className="font-heading text-xl font-semibold text-panel-deep">Business profile</h2>
          <p className="mt-1 text-sm text-muted">Details from your verified session</p>
          <dl className="mt-7 grid gap-4 text-sm">
            <div>
              <dt className="text-muted">Entity name</dt>
              <dd className="mt-1 font-semibold text-text">{session.legalName || 'Not set'}</dd>
            </div>
            <div>
              <dt className="text-muted">Entity type</dt>
              <dd className="mt-1 font-semibold text-text">
                {session.entityCategory || 'Business'}
              </dd>
            </div>
            <div>
              <dt className="text-muted">PAN</dt>
              <dd className="mt-1 font-semibold text-text">{session.pan || 'Not set'}</dd>
            </div>
            <div>
              <dt className="text-muted">GSTIN</dt>
              <dd className="mt-1 font-semibold text-text">{session.gstin || 'Not set'}</dd>
            </div>
            <div>
              <dt className="text-muted">State</dt>
              <dd className="mt-1 font-semibold text-text">{session.state || 'Not set'}</dd>
            </div>
            <div>
              <dt className="text-muted">Brand status</dt>
              <dd className="mt-1 font-semibold text-text">{session.brandStatus || 'Not set'}</dd>
            </div>
          </dl>
        </section>
      </div>
    </>
  );
}

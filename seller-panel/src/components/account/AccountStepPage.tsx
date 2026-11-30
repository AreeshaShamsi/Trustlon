'use client';
import { Check, UploadCloud } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/shell/PageHeader';
import { accountStorageKey } from '@/lib/account';

type Mode = 'kyc' | 'bank' | 'channels' | 'warehouse' | 'catalog-setup';
type Props = { mode: Mode; pathname: string };
const config: Record<Mode, { title: string; fields: string[] }> = {
  kyc: {
    title: 'Upload KYC documents',
    fields: [
      'PAN card',
      'GST certificate',
      'Incorporation proof',
      'Brand ownership proof',
      'Category licenses',
    ],
  },
  bank: { title: 'Add bank account', fields: [] },
  channels: { title: 'Set channels and pricing', fields: [] },
  warehouse: {
    title: 'Add warehouse',
    fields: ['Warehouse address', 'PIN', 'Courier preference', 'Dispatch SLA'],
  },
  'catalog-setup': { title: 'Upload product catalog', fields: [] },
};
function saveProgress(key: Mode) {
  const raw = localStorage.getItem(accountStorageKey);
  let current: string[] = [];
  try {
    current = raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    current = [];
  }
  if (!current.includes(key))
    localStorage.setItem(accountStorageKey, JSON.stringify([...current, key]));
}
function UploadBox({
  label,
  status,
  onChange,
}: {
  label: string;
  status: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-2 rounded-2xl border border-dashed border-border-strong bg-bg p-4 transition hover:border-primary">
      <span className="flex items-center justify-between gap-3 text-sm font-semibold text-text">
        <span>{label}</span>
        <span
          className={`rounded-pill px-2 py-1 text-xs ${status === 'Uploaded' ? 'bg-success-soft text-success' : status === 'Rejected' ? 'bg-error-soft text-error' : 'bg-primary-soft text-primary'}`}
        >
          {status}
        </span>
      </span>
      <span className="flex min-h-20 flex-col items-center justify-center gap-2 text-center text-xs text-muted">
        <UploadCloud size={20} />
        <span>Choose a file or drop it here</span>
      </span>
      <input type="file" className="sr-only" onChange={(event) => onChange(event.currentTarget.files?.[0]?.name.endsWith('.exe') ? 'Rejected' : 'Uploaded')} />
    </label>
  );
}
export function AccountStepPage({ mode, pathname }: Props) {
  const router = useRouter();
  const item = config[mode];
  const [status, setStatus] = useState('Not started');
  const [uploads, setUploads] = useState<Record<string, string>>({});
  const [channels, setChannels] = useState<Record<string, boolean>>({
    B2C: true,
    Dealer: false,
    Franchise: false,
    B2B: false,
    Affiliate: false,
  });
  const [saved, setSaved] = useState(false);
  const save = () => {
    saveProgress(mode);
    setStatus('Saved');
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };
  return (
    <>
      <PageHeader pathname={pathname} />
      <section className="rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
        {mode === 'kyc' && (
          <div className="grid gap-4">
            {item.fields.map((field) => (
              <UploadBox
                key={field}
                label={field}
                status={uploads[field] || 'Not uploaded'}
                onChange={(value) => {
                  setUploads((current) => ({ ...current, [field]: 'Uploading' }));
                  window.setTimeout(() => setUploads((current) => ({ ...current, [field]: value })), 400);
                }}
              />
            ))}
          </div>
        )}
        {mode === 'bank' && (
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold">
              Account number
              <input
                className="h-12 rounded-xl border border-border bg-surface px-3 text-text"
                type="password"
                placeholder="Enter account number"
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold">
              Account number again
              <input
                className="h-12 rounded-xl border border-border bg-surface px-3 text-text"
                placeholder="Re-enter account number"
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold">
              IFSC
              <input
                className="h-12 rounded-xl border border-border bg-surface px-3 text-text"
                placeholder="SBIN0000001"
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold">
              Account holder name
              <input
                className="h-12 rounded-xl border border-border bg-surface px-3 text-text"
                placeholder="Name as per bank"
              />
            </label>
            <div className="sm:col-span-2">
              <span className="text-sm font-semibold">Penny-drop status</span>
              <p className="mt-2 inline-flex rounded-pill bg-warning-soft px-3 py-1 text-xs font-semibold text-warning">
                Not checked
              </p>
            </div>
            <UploadBox
              label="Cancelled cheque"
              status={uploads.cheque || 'Not uploaded'}
              onChange={(value) => {
                setUploads((current) => ({ ...current, cheque: 'Uploading' }));
                window.setTimeout(() => setUploads((current) => ({ ...current, cheque: value })), 400);
              }}
            />
          </div>
        )}
        {mode === 'channels' && (
          <div className="grid gap-4 sm:grid-cols-2">
            {Object.keys(channels).map((channel) => (
              <div key={channel} className="rounded-2xl border border-border p-5">
                <label className="flex min-h-11 items-center justify-between gap-3 text-sm font-semibold">
                  <span>{channel}</span>
                  <input
                    type="checkbox"
                    checked={channels[channel]}
                    onChange={(event) =>
                      setChannels((current) => ({ ...current, [channel]: event.target.checked }))
                    }
                    className="size-5 accent-primary"
                  />
                </label>
                {channels[channel] && (
                  <div className="mt-4 grid gap-3">
                    <input
                      className="h-11 rounded-xl border border-border px-3 text-sm"
                      placeholder="Consumer price / MOQ"
                    />
                    <input
                      className="h-11 rounded-xl border border-border px-3 text-sm"
                      placeholder="Commission rate"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        {mode === 'warehouse' && (
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold sm:col-span-2">
              Warehouse address
              <textarea
                className="min-h-28 rounded-xl border border-border bg-surface p-3 text-text"
                placeholder="Street, area and landmark"
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold">
              PIN
              <input
                className="h-12 rounded-xl border border-border bg-surface px-3 text-text"
                placeholder="560001"
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold">
              Courier preference
              <select className="h-12 rounded-xl border border-border bg-surface px-3 text-text">
                <option>Preferred courier partner</option>
                <option>Trustlon logistics</option>
                <option>Brand-managed delivery</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold">
              Dispatch SLA
              <select className="h-12 rounded-xl border border-border bg-surface px-3 text-text">
                <option>Within 24 hours</option>
                <option>Within 48 hours</option>
                <option>Within 72 hours</option>
              </select>
            </label>
          </div>
        )}
        {mode === 'catalog-setup' && (
          <div className="grid gap-5">
            <UploadBox
              label="Product catalog CSV"
              status={uploads.catalog || 'Not uploaded'}
            onChange={(value) => {
              setUploads((current) => ({ ...current, catalog: 'Uploading' }));
              window.setTimeout(() => setUploads((current) => ({ ...current, catalog: value })), 400);
            }}
            />
            <p className="text-sm text-muted">
              Need to manage product details?{' '}
              <button
                type="button"
                className="font-semibold text-primary hover:underline"
                onClick={() => router.push('/dashboard/catalog')}
              >
                Open Master catalog
              </button>
            </p>
          </div>
        )}
        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border pt-6">
          <button
            type="button"
            onClick={save}
            className="min-h-11 rounded-xl bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-hover"
          >
            Save
          </button>
          <span
            className={`rounded-pill px-3 py-1 text-xs font-semibold ${status === 'Saved' ? 'bg-success-soft text-success' : 'bg-primary-soft text-primary'}`}
          >
            {saved ? (
              <span className="inline-flex items-center gap-1">
                <Check size={13} />
                Saved
              </span>
            ) : (
              status
            )}
          </span>
        </div>
      </section>
    </>
  );
}

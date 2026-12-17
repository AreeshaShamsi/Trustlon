'use client';

import type { ReactNode } from 'react';
import { Trash2 } from 'lucide-react';
import { CatalogCard, FormDialog, StatusBadge, primaryButton, secondaryButton } from '@/components/catalog/CatalogShared';
import type { PricingStatus } from './catalog-pricing-data';

export const pricingInput = 'h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-text shadow-sm outline-none transition placeholder:text-placeholder focus:border-focus focus:ring-4 focus:ring-focus/20';

export function PricingSummary({ items }: { items: { label: string; value: string | number; detail: string }[] }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{items.map((item) => <CatalogCard key={item.label} className="p-5"><p className="text-sm text-muted">{item.label}</p><p className="mt-2 font-heading text-2xl font-bold text-panel-deep">{item.value}</p><p className="mt-1 text-xs text-muted">{item.detail}</p></CatalogCard>)}</div>;
}

export function PricingStatusBadge({ status }: { status: PricingStatus }) {
  return <StatusBadge status={status} />;
}

export function FormActions({ onCancel, submitLabel = 'Save changes' }: { onCancel: () => void; submitLabel?: string }) {
  return <div className="mt-6 flex justify-end gap-3 border-t border-border pt-4"><button type="button" onClick={onCancel} className={secondaryButton}>Cancel</button><button type="submit" className={primaryButton}>{submitLabel}</button></div>;
}

export function ConfirmDeleteDialog({ open, label, onClose, onConfirm }: { open: boolean; label: string; onClose: () => void; onConfirm: () => void }) {
  return <FormDialog open={open} title="Delete this rule?" onClose={onClose}><p className="text-sm leading-6 text-muted">This will remove <span className="font-semibold text-text">{label}</span> from this pricing workspace.</p><div className="mt-6 flex justify-end gap-3"><button type="button" onClick={onClose} className={secondaryButton}>Keep it</button><button type="button" onClick={onConfirm} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-error px-4 text-sm font-semibold text-on-primary transition hover:opacity-90"><Trash2 size={16} aria-hidden="true" />Delete</button></div></FormDialog>;
}

export function FieldLabel({ label, children, required = false }: { label: string; children: ReactNode; required?: boolean }) {
  return <label className="grid gap-1.5 text-sm font-medium text-text"><span>{label}{required && <span className="ml-1 text-error">*</span>}</span>{children}</label>;
}

export function PricingFormError({ children }: { children: ReactNode }) {
  return <div role="alert" className="rounded-xl border border-error/30 bg-error-soft px-3 py-2 text-sm text-error">{children}</div>;
}

'use client';

import type { ReactNode } from 'react';
import { Check, ChevronDown, Download, Plus, Search } from 'lucide-react';
import { Dialog } from '@trustlon/design-system/components';
import type { CatalogStatus, ImportStatus } from './catalog-data';

export const primaryButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary-hover focus:outline-none focus:ring-4 focus:ring-focus/20 disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-text';
export const secondaryButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 text-sm font-semibold text-primary transition hover:border-primary hover:bg-primary-soft focus:outline-none focus:ring-4 focus:ring-focus/20 disabled:cursor-not-allowed disabled:opacity-60';
export const inputClass = 'h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-text shadow-sm outline-none transition placeholder:text-placeholder focus:border-focus focus:ring-4 focus:ring-focus/20';

export function StatusBadge({ status }: { status: CatalogStatus | ImportStatus | 'Active' | 'Draft' | 'Needs review' | 'Expired' }) {
  const tone = status === 'Active' || status === 'Completed' ? 'bg-success-soft text-success' : status === 'Processing' ? 'bg-primary-soft text-primary' : status === 'Needs review' || status === 'Completed with errors' ? 'bg-warning-soft text-warning' : 'bg-disabled-bg text-muted';
  return <span className={`inline-flex items-center rounded-pill px-2.5 py-1 text-xs font-semibold ${tone}`}>{status}</span>;
}

export function Notice({ children, onDismiss }: { children: ReactNode; onDismiss?: () => void }) {
  return <div className="flex items-center justify-between gap-3 rounded-xl border border-success bg-success-soft px-4 py-3 text-sm text-success" role="status"><span className="flex items-center gap-2"><Check size={16} aria-hidden="true" />{children}</span>{onDismiss && <button type="button" onClick={onDismiss} className="text-xs font-semibold underline">Dismiss</button>}</div>;
}

export function CatalogToolbar({ search, onSearch, searchPlaceholder, children }: { search: string; onSearch: (value: string) => void; searchPlaceholder: string; children?: ReactNode }) {
  return <div className="flex flex-col gap-3 border-b border-border pb-5 lg:flex-row lg:items-center lg:justify-between"><div className="relative w-full lg:max-w-sm"><Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder={searchPlaceholder} aria-label={searchPlaceholder} className={`${inputClass} pl-10`} /></div><div className="flex flex-wrap gap-2">{children}</div></div>;
}

export function SelectControl({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return <label className="grid min-w-36 gap-1.5"><span className="sr-only">{label}</span><span className="relative"><select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className={`${inputClass} appearance-none pr-9`}><option value="">{label}</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select><ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" /></span></label>;
}

export function CatalogCard({ title, description, action, children, className = '' }: { title?: string; description?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`min-w-0 rounded-card border border-border bg-surface p-5 shadow-card sm:p-6 ${className}`}><div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">{(title || description) && <div>{title && <h2 className="font-heading text-lg font-semibold text-panel-deep">{title}</h2>}{description && <p className="mt-1 text-sm text-muted">{description}</p>}</div>}{action}</div>{children}</section>;
}

export function FormDialog({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  return <Dialog open={open} title={title} onClose={onClose} className="max-w-xl bg-surface text-text"><div>{children}</div></Dialog>;
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="grid min-h-48 place-items-center rounded-xl border border-dashed border-border-strong bg-bg p-8 text-center"><div><div className="mx-auto grid size-11 place-items-center rounded-2xl bg-primary-soft text-primary"><Plus size={21} aria-hidden="true" /></div><h3 className="mt-4 font-semibold text-text">{title}</h3><p className="mt-1 max-w-sm text-sm text-muted">{description}</p>{action}</div></div>;
}

export function DownloadButton({ onClick, children = 'Export' }: { onClick: () => void; children?: ReactNode }) {
  return <button type="button" onClick={onClick} className={secondaryButton}><Download size={16} aria-hidden="true" />{children}</button>;
}

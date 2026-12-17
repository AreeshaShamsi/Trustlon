'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@trustlon/design-system/components';
import { PageHeader } from '@/components/shell/PageHeader';
import { CatalogCard, CatalogToolbar, EmptyState, FormDialog, Notice, SelectControl, inputClass, primaryButton, secondaryButton } from '@/components/catalog/CatalogShared';
import { ConfirmDeleteDialog, FieldLabel, FormActions, PricingFormError, PricingStatusBadge, PricingSummary, pricingInput } from './CatalogPricingShared';
import { catalogPricingProducts, initialMoqSlabs, type MoqSlab, type MoqTier, type PricingStatus } from './catalog-pricing-data';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const discount = (base: number, slab: number) => base > 0 ? Math.max(0, ((base - slab) / base) * 100) : 0;
const dateLabel = (value: string) => new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${value}T00:00:00`));

export function B2bMoqSalesSlabsModule() {
  const [rows, setRows] = useState(initialMoqSlabs);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [partnerGroup, setPartnerGroup] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<MoqSlab | null>(null);
  const [tiers, setTiers] = useState<MoqTier[]>([]);
  const [basePriceDraft, setBasePriceDraft] = useState(0);
  const [deleteRow, setDeleteRow] = useState<MoqSlab | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const categories = Array.from(new Set(rows.map((row) => row.category)));
  const groups = Array.from(new Set(rows.map((row) => row.partnerGroup)));
  const filteredRows = useMemo(() => rows.filter((row) => { const query = search.toLowerCase(); return (!query || `${row.product} ${row.sku}`.toLowerCase().includes(query)) && (!category || row.category === category) && (!status || row.status === status) && (!partnerGroup || row.partnerGroup === partnerGroup); }), [rows, search, category, status, partnerGroup]);

  const openNew = () => { setEditing(null); setTiers([{ minQty: 10, maxQty: null, price: 0 }]); setBasePriceDraft(0); setError(''); setDialogOpen(true); };
  const openEdit = (row: MoqSlab) => { setEditing(row); setTiers(row.tiers.map((tier) => ({ ...tier }))); setBasePriceDraft(row.basePrice); setError(''); setDialogOpen(true); };
  const updateTier = (index: number, key: keyof MoqTier, value: string) => setTiers((current) => current.map((tier, tierIndex) => tierIndex === index ? { ...tier, [key]: key === 'maxQty' ? (value ? Number(value) : null) : Number(value) } : tier));
  const validateTiers = () => {
    if (tiers.length === 0) return 'Add at least one quantity tier.';
    const sorted = [...tiers].sort((a, b) => a.minQty - b.minQty);
    for (let index = 0; index < sorted.length; index += 1) {
      const tier = sorted[index];
      if (tier.minQty < 1 || tier.price < 0 || (tier.maxQty !== null && tier.maxQty < tier.minQty)) return 'Each tier needs a valid quantity range and non-negative price.';
      const next = sorted[index + 1];
      if (next && tier.maxQty !== null && next.minQty <= tier.maxQty) return 'Quantity tiers cannot overlap.';
    }
    return '';
  };
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const tierError = validateTiers(); if (tierError) { setError(tierError); return; }
    const data = new FormData(event.currentTarget); const product = catalogPricingProducts.find((item) => item.sku === String(data.get('sku')));
    const next: MoqSlab = { id: editing?.id ?? `MOQ-${String(rows.length + 1).padStart(3, '0')}`, product: product?.label ?? '', sku: String(data.get('sku')), category: String(data.get('category')), partnerGroup: String(data.get('partnerGroup')), basePrice: basePriceDraft, tiers: [...tiers].sort((a, b) => a.minQty - b.minQty), effectiveFrom: String(data.get('effectiveFrom')), effectiveUntil: String(data.get('effectiveUntil')), status: String(data.get('status')) as PricingStatus };
    if (!next.sku || next.basePrice < 0) { setError('Select a product and enter a valid base price.'); return; }
    setRows((current) => editing ? current.map((row) => row.id === editing.id ? next : row) : [next, ...current]); setDialogOpen(false); setNotice(`${next.product} sales slabs were ${editing ? 'updated' : 'created'}.`);
  };

  const columns: DataTableColumn<MoqSlab>[] = [
    { key: 'product', header: 'Product Name', primary: true, minWidth: 190, flex: 1.5, cell: (row) => <div><p className="font-semibold text-text">{row.product}</p><p className="font-mono text-xs text-muted">{row.id}</p></div>, sortValue: (row) => row.product },
    { key: 'sku', header: 'SKU', minWidth: 120, cell: (row) => <span className="font-mono text-xs text-muted">{row.sku}</span> },
    { key: 'category', header: 'Category', minWidth: 140, cell: (row) => row.category },
    { key: 'partnerGroup', header: 'Partner Group', minWidth: 190, cell: (row) => row.partnerGroup },
    { key: 'moq', header: 'MOQ', width: 80, align: 'end', cell: (row) => row.tiers[0]?.minQty ?? 0, sortValue: (row) => row.tiers[0]?.minQty ?? 0 },
    { key: 'maxQty', header: 'Maximum Quantity', width: 130, align: 'end', cell: (row) => row.tiers[0]?.maxQty ?? '500+' },
    { key: 'base', header: 'Base Price', minWidth: 110, align: 'end', cell: (row) => money.format(row.basePrice), sortValue: (row) => row.basePrice },
    { key: 'slab', header: 'Slab Price', minWidth: 110, align: 'end', cell: (row) => money.format(row.tiers[0]?.price ?? 0), sortValue: (row) => row.tiers[0]?.price ?? 0 },
    { key: 'discount', header: 'Discount', width: 95, align: 'end', cell: (row) => `${discount(row.basePrice, row.tiers[0]?.price ?? row.basePrice).toFixed(1)}%` },
    { key: 'status', header: 'Status', width: 120, cell: (row) => <PricingStatusBadge status={row.status} /> },
    { key: 'actions', header: 'Actions', width: 110, cell: (row) => <div className="flex gap-1"><button type="button" aria-label={`Edit ${row.product}`} onClick={() => openEdit(row)} className="grid size-9 place-items-center rounded-lg text-primary hover:bg-primary-soft"><Edit2 size={16} /></button><button type="button" aria-label={`Delete ${row.product}`} onClick={() => setDeleteRow(row)} className="grid size-9 place-items-center rounded-lg text-error hover:bg-error-soft"><Trash2 size={16} /></button></div> },
  ];

  return <div className="min-w-0"><PageHeader pathname="/dashboard/catalog/b2b-moq" /><div className="space-y-6">{notice && <Notice onDismiss={() => setNotice('')}>{notice}</Notice>}<PricingSummary items={[{ label: 'Total Products with MOQ', value: new Set(rows.map((row) => row.sku)).size, detail: 'Products with quantity pricing' }, { label: 'Active Pricing Slabs', value: rows.filter((row) => row.status === 'Active').reduce((sum, row) => sum + row.tiers.length, 0), detail: 'Quantity tiers in effect' }, { label: 'B2B Partners Covered', value: new Set(rows.map((row) => row.partnerGroup)).size, detail: 'Partner groups included' }, { label: 'Highest Volume Discount', value: `${Math.max(...rows.flatMap((row) => row.tiers.map((tier) => discount(row.basePrice, tier.price)))).toFixed(1)}%`, detail: 'Across all active tiers' }]} /><CatalogCard title="Quantity-based pricing" description="Configure minimum order quantities and volume pricing for B2B buyers." action={<button type="button" onClick={openNew} className={primaryButton}><Plus size={17} />Add Sales Slab</button>}><CatalogToolbar search={search} onSearch={setSearch} searchPlaceholder="Search by product name or SKU"><SelectControl label="Category" value={category} onChange={setCategory} options={categories} /><SelectControl label="Status" value={status} onChange={setStatus} options={['Active', 'Draft', 'Needs review', 'Expired']} /><SelectControl label="Partner group" value={partnerGroup} onChange={setPartnerGroup} options={groups} /></CatalogToolbar><div className="mt-5"><DataTable columns={columns} rows={filteredRows} rowKey={(row) => row.id} caption="B2B MOQ sales slabs" pagination pageSize={8} empty={<EmptyState title="No sales slabs found" description="Adjust the filters or add a new B2B quantity slab." action={<button type="button" onClick={openNew} className={`${primaryButton} mt-4`}><Plus size={16} />Add Sales Slab</button>} />} /></div></CatalogCard>
    <FormDialog open={dialogOpen} title={editing ? 'Edit B2B sales slabs' : 'Add B2B sales slabs'} onClose={() => setDialogOpen(false)}><form key={editing?.id ?? 'new'} onSubmit={save} className="grid gap-4">{error && <PricingFormError>{error}</PricingFormError>}<div className="grid gap-4 sm:grid-cols-2"><FieldLabel label="Product / SKU" required><select name="sku" required defaultValue={editing?.sku ?? catalogPricingProducts[0].sku} className={inputClass}>{catalogPricingProducts.map((product) => <option key={product.sku} value={product.sku}>{product.label} ({product.sku})</option>)}</select></FieldLabel><FieldLabel label="Category" required><input name="category" required defaultValue={editing?.category ?? catalogPricingProducts[0].category} className={inputClass} /></FieldLabel><FieldLabel label="Partner Group" required><input name="partnerGroup" required defaultValue={editing?.partnerGroup ?? 'B2B Institutional Buyers'} className={inputClass} /></FieldLabel><FieldLabel label="Base Price" required><input name="basePrice" type="number" min="0" required value={basePriceDraft} onChange={(event) => setBasePriceDraft(Number(event.target.value))} className={inputClass} /></FieldLabel><FieldLabel label="Effective From" required><input name="effectiveFrom" type="date" required defaultValue={editing?.effectiveFrom ?? '2026-12-14'} className={inputClass} /></FieldLabel><FieldLabel label="Effective Until" required><input name="effectiveUntil" type="date" required defaultValue={editing?.effectiveUntil ?? '2026-12-31'} className={inputClass} /></FieldLabel><FieldLabel label="Status" required><select name="status" defaultValue={editing?.status ?? 'Draft'} className={inputClass}><option>Active</option><option>Draft</option><option>Needs review</option><option>Expired</option></select></FieldLabel></div><div className="rounded-xl border border-border bg-bg p-4"><div className="mb-3 flex items-center justify-between gap-3"><div><h3 className="text-sm font-semibold text-text">Quantity tiers</h3><p className="mt-1 text-xs text-muted">The last tier can remain open-ended.</p></div><button type="button" onClick={() => setTiers((current) => [...current, { minQty: (current.at(-1)?.maxQty ?? current.at(-1)?.minQty ?? 0) + 1, maxQty: null, price: 0 }])} className={secondaryButton}><Plus size={15} />Add tier</button></div><div className="grid gap-3">{tiers.map((tier, index) => <div key={`${index}-${tier.minQty}`} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]"><FieldLabel label="Minimum quantity"><input type="number" min="1" value={tier.minQty} onChange={(event) => updateTier(index, 'minQty', event.target.value)} className={pricingInput} /></FieldLabel><FieldLabel label="Maximum quantity"><input type="number" min="1" value={tier.maxQty ?? ''} onChange={(event) => updateTier(index, 'maxQty', event.target.value)} placeholder="No limit" className={pricingInput} /></FieldLabel><FieldLabel label="Unit price"><input type="number" min="0" value={tier.price} onChange={(event) => updateTier(index, 'price', event.target.value)} className={pricingInput} /></FieldLabel><button type="button" aria-label="Remove tier" disabled={tiers.length === 1} onClick={() => setTiers((current) => current.filter((_, tierIndex) => tierIndex !== index))} className="grid size-11 place-items-center rounded-xl text-error hover:bg-error-soft disabled:opacity-40"><X size={17} /></button></div>)}</div><div className="mt-4 rounded-xl border border-primary/20 bg-primary-soft p-3"><p className="text-xs font-semibold uppercase tracking-wide text-primary">Pricing preview</p><div className="mt-2 flex flex-wrap gap-2">{tiers.map((tier, index) => <span key={`preview-${index}`} className="rounded-lg bg-surface px-3 py-2 text-xs text-text">{tier.minQty}–{tier.maxQty ?? '∞'} units: {money.format(tier.price)} ({discount(basePriceDraft, tier.price).toFixed(1)}% off)</span>)}</div></div></div><FormActions onCancel={() => setDialogOpen(false)} submitLabel={editing ? 'Save changes' : 'Create sales slabs'} /></form></FormDialog>
    <ConfirmDeleteDialog open={Boolean(deleteRow)} label={deleteRow?.product ?? ''} onClose={() => setDeleteRow(null)} onConfirm={() => { if (deleteRow) { setRows((current) => current.filter((row) => row.id !== deleteRow.id)); setNotice(`${deleteRow.product} sales slabs were deleted.`); } setDeleteRow(null); }} /></div></div>;
}

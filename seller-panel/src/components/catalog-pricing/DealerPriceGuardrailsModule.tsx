'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@trustlon/design-system/components';
import { PageHeader } from '@/components/shell/PageHeader';
import { CatalogCard, CatalogToolbar, EmptyState, FormDialog, Notice, SelectControl, inputClass, primaryButton } from '@/components/catalog/CatalogShared';
import { ConfirmDeleteDialog, FieldLabel, FormActions, PricingFormError, PricingStatusBadge, PricingSummary } from './CatalogPricingShared';
import { catalogPricingProducts, initialGuardrails, type GuardrailRule, type PricingStatus } from './catalog-pricing-data';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const dateLabel = (value: string) => new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${value}T00:00:00`));

export function DealerPriceGuardrailsModule() {
  const [rows, setRows] = useState(initialGuardrails);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [dealer, setDealer] = useState('');
  const [status, setStatus] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<GuardrailRule | null>(null);
  const [deleteRow, setDeleteRow] = useState<GuardrailRule | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const dealers = Array.from(new Set(rows.map((row) => row.dealer)));
  const categories = Array.from(new Set(rows.map((row) => row.category)));
  const filteredRows = useMemo(() => rows.filter((row) => { const query = search.toLowerCase(); return (!query || `${row.name} ${row.sku} ${row.product}`.toLowerCase().includes(query)) && (!category || row.category === category) && (!dealer || row.dealer === dealer) && (!status || row.status === status); }), [rows, search, category, dealer, status]);
  const openNew = () => { setEditing(null); setError(''); setDialogOpen(true); };
  const openEdit = (row: GuardrailRule) => { setEditing(row); setError(''); setDialogOpen(true); };

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const minPrice = Number(data.get('minPrice')); const maxPrice = Number(data.get('maxPrice')); const minMargin = Number(data.get('minMargin')); const maxDiscount = Number(data.get('maxDiscount'));
    if (minPrice > maxPrice) { setError('Minimum selling price cannot exceed maximum selling price.'); return; }
    if (minMargin < 0 || minMargin > 100 || maxDiscount < 0 || maxDiscount > 100) { setError('Margin and discount percentages must be between 0 and 100.'); return; }
    const product = catalogPricingProducts.find((item) => item.sku === String(data.get('sku')));
    const next: GuardrailRule = { id: editing?.id ?? `GR-${String(rows.length + 1).padStart(3, '0')}`, name: String(data.get('name')).trim(), sku: String(data.get('sku')), product: product?.label ?? '', category: String(data.get('category')), dealer: String(data.get('dealer')).trim(), minPrice, maxPrice, minMargin, maxDiscount, effectiveFrom: String(data.get('effectiveFrom')), effectiveUntil: String(data.get('effectiveUntil')), status: String(data.get('status')) as PricingStatus };
    if (!next.name || !next.dealer || !next.sku) { setError('Complete all required fields before saving.'); return; }
    setRows((current) => editing ? current.map((row) => row.id === editing.id ? next : row) : [next, ...current]); setDialogOpen(false); setNotice(`${next.name} was ${editing ? 'updated' : 'created'}.`);
  };

  const columns: DataTableColumn<GuardrailRule>[] = [
    { key: 'name', header: 'Rule Name', primary: true, minWidth: 190, flex: 1.5, cell: (row) => <div><p className="font-semibold text-text">{row.name}</p><p className="font-mono text-xs text-muted">{row.id}</p></div>, sortValue: (row) => row.name },
    { key: 'product', header: 'SKU / Product', minWidth: 185, cell: (row) => <div><p className="text-sm text-text">{row.product}</p><p className="font-mono text-xs text-muted">{row.sku}</p></div> },
    { key: 'category', header: 'Product Category', minWidth: 145, cell: (row) => row.category },
    { key: 'dealer', header: 'Dealer / Group', minWidth: 175, cell: (row) => row.dealer },
    { key: 'minPrice', header: 'Minimum Selling Price', minWidth: 150, align: 'end', cell: (row) => money.format(row.minPrice), sortValue: (row) => row.minPrice },
    { key: 'maxPrice', header: 'Maximum Selling Price', minWidth: 150, align: 'end', cell: (row) => money.format(row.maxPrice), sortValue: (row) => row.maxPrice },
    { key: 'margin', header: 'Min Margin', width: 105, align: 'end', cell: (row) => `${row.minMargin}%`, sortValue: (row) => row.minMargin },
    { key: 'discount', header: 'Max Discount', width: 110, align: 'end', cell: (row) => `${row.maxDiscount}%`, sortValue: (row) => row.maxDiscount },
    { key: 'effective', header: 'Effective Date', minWidth: 135, cell: (row) => dateLabel(row.effectiveFrom) },
    { key: 'status', header: 'Status', width: 125, cell: (row) => <PricingStatusBadge status={row.status} /> },
    { key: 'actions', header: 'Actions', width: 110, cell: (row) => <div className="flex gap-1"><button type="button" aria-label={`Edit ${row.name}`} onClick={() => openEdit(row)} className="grid size-9 place-items-center rounded-lg text-primary hover:bg-primary-soft"><Edit2 size={16} /></button><button type="button" aria-label={`Delete ${row.name}`} onClick={() => setDeleteRow(row)} className="grid size-9 place-items-center rounded-lg text-error hover:bg-error-soft"><Trash2 size={16} /></button></div> },
  ];

  return <div className="min-w-0"><PageHeader pathname="/dashboard/catalog/dealer-guardrails" /><div className="space-y-6">{notice && <Notice onDismiss={() => setNotice('')}>{notice}</Notice>}<PricingSummary items={[{ label: 'Total Guardrail Rules', value: rows.length, detail: 'Across dealer channels' }, { label: 'Active Rules', value: rows.filter((row) => row.status === 'Active').length, detail: 'Currently enforced' }, { label: 'Dealers Covered', value: new Set(rows.map((row) => row.dealer)).size, detail: 'Dealer groups included' }, { label: 'Rules Requiring Review', value: rows.filter((row) => row.status === 'Needs review').length, detail: 'Needs attention' }]} /><CatalogCard title="Dealer pricing restrictions" description="Protect margins while keeping dealer pricing flexible." action={<button type="button" onClick={openNew} className={primaryButton}><Plus size={17} />Add Guardrail</button>}><CatalogToolbar search={search} onSearch={setSearch} searchPlaceholder="Search by rule name or SKU"><SelectControl label="Category" value={category} onChange={setCategory} options={categories} /><SelectControl label="Dealer" value={dealer} onChange={setDealer} options={dealers} /><SelectControl label="Status" value={status} onChange={setStatus} options={['Active', 'Draft', 'Needs review', 'Expired']} /></CatalogToolbar><div className="mt-5"><DataTable columns={columns} rows={filteredRows} rowKey={(row) => row.id} caption="Dealer price guardrails" pagination pageSize={8} empty={<EmptyState title="No guardrails found" description="Adjust the filters or add a pricing guardrail." action={<button type="button" onClick={openNew} className={`${primaryButton} mt-4`}><Plus size={16} />Add Guardrail</button>} />} /></div></CatalogCard>
    <FormDialog open={dialogOpen} title={editing ? 'Edit dealer guardrail' : 'Add dealer guardrail'} onClose={() => setDialogOpen(false)}><form key={editing?.id ?? 'new'} onSubmit={save} className="grid gap-4 sm:grid-cols-2">{error && <div className="sm:col-span-2"><PricingFormError>{error}</PricingFormError></div>}<FieldLabel label="Rule Name" required><input name="name" required defaultValue={editing?.name} className={inputClass} /></FieldLabel><FieldLabel label="Product / SKU" required><select name="sku" required defaultValue={editing?.sku ?? catalogPricingProducts[0].sku} className={inputClass}>{catalogPricingProducts.map((product) => <option key={product.sku} value={product.sku}>{product.label} ({product.sku})</option>)}</select></FieldLabel><FieldLabel label="Category" required><input name="category" required defaultValue={editing?.category ?? catalogPricingProducts[0].category} className={inputClass} /></FieldLabel><FieldLabel label="Dealer / Dealer Group" required><input name="dealer" required defaultValue={editing?.dealer} placeholder="e.g. North Star Dealers" className={inputClass} /></FieldLabel><FieldLabel label="Minimum Selling Price" required><input name="minPrice" type="number" min="0" required defaultValue={editing?.minPrice ?? 0} className={inputClass} /></FieldLabel><FieldLabel label="Maximum Selling Price" required><input name="maxPrice" type="number" min="0" required defaultValue={editing?.maxPrice ?? 0} className={inputClass} /></FieldLabel><FieldLabel label="Minimum Margin (%)" required><input name="minMargin" type="number" min="0" max="100" step="0.1" required defaultValue={editing?.minMargin ?? 0} className={inputClass} /></FieldLabel><FieldLabel label="Maximum Discount (%)" required><input name="maxDiscount" type="number" min="0" max="100" step="0.1" required defaultValue={editing?.maxDiscount ?? 0} className={inputClass} /></FieldLabel><FieldLabel label="Effective From" required><input name="effectiveFrom" type="date" required defaultValue={editing?.effectiveFrom ?? '2026-12-14'} className={inputClass} /></FieldLabel><FieldLabel label="Effective Until" required><input name="effectiveUntil" type="date" required defaultValue={editing?.effectiveUntil ?? '2026-12-31'} className={inputClass} /></FieldLabel><FieldLabel label="Status" required><select name="status" defaultValue={editing?.status ?? 'Draft'} className={inputClass}><option>Active</option><option>Draft</option><option>Needs review</option><option>Expired</option></select></FieldLabel><div className="sm:col-span-2"><FormActions onCancel={() => setDialogOpen(false)} submitLabel={editing ? 'Save changes' : 'Create guardrail'} /></div></form></FormDialog>
    <ConfirmDeleteDialog open={Boolean(deleteRow)} label={deleteRow?.name ?? ''} onClose={() => setDeleteRow(null)} onConfirm={() => { if (deleteRow) { setRows((current) => current.filter((row) => row.id !== deleteRow.id)); setNotice(`${deleteRow.name} was deleted.`); } setDeleteRow(null); }} /></div></div>;
}

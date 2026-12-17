'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@trustlon/design-system/components';
import { PageHeader } from '@/components/shell/PageHeader';
import { CatalogCard, CatalogToolbar, EmptyState, FormDialog, Notice, SelectControl, inputClass, primaryButton } from '@/components/catalog/CatalogShared';
import { ConfirmDeleteDialog, FieldLabel, FormActions, PricingFormError, PricingStatusBadge, PricingSummary } from './CatalogPricingShared';
import { catalogPricingPartners, catalogPricingProducts, initialPriceLists, type PartnerType, type PriceList, type PriceListType, type PricingStatus } from './catalog-pricing-data';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const dateLabel = (value: string) => new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${value}T00:00:00`));

export function PriceListsModule() {
  const [rows, setRows] = useState(initialPriceLists);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [partnerType, setPartnerType] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PriceList | null>(null);
  const [deleteRow, setDeleteRow] = useState<PriceList | null>(null);
  const [notice, setNotice] = useState('');

  const filteredRows = useMemo(() => rows.filter((row) => {
    const query = search.toLowerCase();
    return (!query || `${row.name} ${row.id}`.toLowerCase().includes(query)) && (!type || row.type === type) && (!status || row.status === status) && (!partnerType || row.partnerType === partnerType);
  }), [rows, search, type, status, partnerType]);

  const openNew = () => { setEditing(null); setDialogOpen(true); };
  const openEdit = (row: PriceList) => { setEditing(row); setDialogOpen(true); };
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: PriceList = {
      id: editing?.id ?? `PL-2026-${String(rows.length + 24).padStart(3, '0')}`,
      name: String(data.get('name') ?? '').trim(), description: String(data.get('description') ?? '').trim(),
      type: String(data.get('type')) as PriceListType, partnerType: String(data.get('partnerType')) as PartnerType,
      assignedPartners: data.getAll('partners').length, assignedPartnerNames: data.getAll('partners').map(String), currency: 'INR', validFrom: String(data.get('validFrom')), validUntil: String(data.get('validUntil')),
      status: String(data.get('status')) as PricingStatus, skus: data.getAll('skus').map(String),
    };
    if (!next.name || !next.validFrom || !next.validUntil || next.skus.length === 0) return;
    setRows((current) => editing ? current.map((row) => row.id === editing.id ? next : row) : [next, ...current]);
    setDialogOpen(false); setNotice(`${next.name} was ${editing ? 'updated' : 'created'}.`);
  };

  const columns: DataTableColumn<PriceList>[] = [
    { key: 'name', header: 'Price List Name', primary: true, minWidth: 210, flex: 2, cell: (row) => <div><p className="font-semibold text-text">{row.name}</p><p className="text-xs text-muted">{row.description}</p></div>, sortValue: (row) => row.name },
    { key: 'id', header: 'Price List ID', minWidth: 125, cell: (row) => <span className="font-mono text-xs text-muted">{row.id}</span> },
    { key: 'type', header: 'Price Type', minWidth: 120, cell: (row) => row.type },
    { key: 'partner', header: 'Partner Type', minWidth: 120, cell: (row) => row.partnerType },
    { key: 'assigned', header: 'Assigned Partners', minWidth: 135, align: 'end', cell: (row) => row.assignedPartners, sortValue: (row) => row.assignedPartners },
    { key: 'currency', header: 'Currency', width: 95, cell: (row) => row.currency },
    { key: 'valid', header: 'Validity', minWidth: 190, cell: (row) => <span className="text-xs text-muted">{dateLabel(row.validFrom)} – {dateLabel(row.validUntil)}</span> },
    { key: 'status', header: 'Status', minWidth: 125, cell: (row) => <PricingStatusBadge status={row.status} /> },
    { key: 'actions', header: 'Actions', width: 110, cell: (row) => <div className="flex gap-1"><button type="button" aria-label={`Edit ${row.name}`} onClick={() => openEdit(row)} className="grid size-9 place-items-center rounded-lg text-primary hover:bg-primary-soft"><Edit2 size={16} /></button><button type="button" aria-label={`Delete ${row.name}`} onClick={() => setDeleteRow(row)} className="grid size-9 place-items-center rounded-lg text-error hover:bg-error-soft"><Trash2 size={16} /></button></div> },
  ];

  return <div className="min-w-0"><PageHeader pathname="/dashboard/catalog/price-lists" /><div className="space-y-6">
    {notice && <Notice onDismiss={() => setNotice('')}>{notice}</Notice>}
    <PricingSummary items={[{ label: 'Total Price Lists', value: rows.length, detail: 'Across all channels' }, { label: 'Active Price Lists', value: rows.filter((row) => row.status === 'Active').length, detail: 'Currently in effect' }, { label: 'Assigned Partners', value: rows.reduce((sum, row) => sum + row.assignedPartners, 0), detail: 'Across active lists' }, { label: 'Expiring Soon', value: rows.filter((row) => row.validUntil < '2026-12-01').length, detail: 'Within the next 90 days' }]} />
    <CatalogCard title="Pricing structures" description="Create, assign and maintain channel-specific price lists." action={<button type="button" onClick={openNew} className={primaryButton}><Plus size={17} />Add Price List</button>}>
      <CatalogToolbar search={search} onSearch={setSearch} searchPlaceholder="Search by price list name or ID"><SelectControl label="Price type" value={type} onChange={setType} options={['Standard', 'Custom', 'Promotional']} /><SelectControl label="Status" value={status} onChange={setStatus} options={['Active', 'Draft', 'Needs review', 'Expired']} /><SelectControl label="Partner type" value={partnerType} onChange={setPartnerType} options={['Dealer', 'Franchise', 'B2B']} /></CatalogToolbar>
      <div className="mt-5"><DataTable columns={columns} rows={filteredRows} rowKey={(row) => row.id} caption="Price lists" pagination pageSize={8} empty={<EmptyState title="No price lists found" description="Try a different filter or create a new price list." action={<button type="button" onClick={openNew} className={`${primaryButton} mt-4`}><Plus size={16} />Add Price List</button>} />} /></div>
    </CatalogCard>
    <FormDialog open={dialogOpen} title={editing ? 'Edit price list' : 'Add price list'} onClose={() => setDialogOpen(false)}><form key={editing?.id ?? 'new'} onSubmit={save} className="grid gap-4 sm:grid-cols-2"><FieldLabel label="Price List Name" required><input name="name" required defaultValue={editing?.name} className={inputClass} /></FieldLabel><FieldLabel label="Price List Type" required><select name="type" required defaultValue={editing?.type ?? 'Standard'} className={inputClass}><option>Standard</option><option>Custom</option><option>Promotional</option></select></FieldLabel><FieldLabel label="Partner Type" required><select name="partnerType" required defaultValue={editing?.partnerType ?? 'Dealer'} className={inputClass}><option>Dealer</option><option>Franchise</option><option>B2B</option></select></FieldLabel><FieldLabel label="Assigned Partners" required><span className="rounded-xl border border-border bg-bg px-3 py-3 text-sm text-muted">Select partners below</span></FieldLabel><FieldLabel label="Valid From" required><input name="validFrom" type="date" required defaultValue={editing?.validFrom ?? '2026-12-14'} className={inputClass} /></FieldLabel><FieldLabel label="Valid Until" required><input name="validUntil" type="date" required defaultValue={editing?.validUntil ?? '2026-12-31'} className={inputClass} /></FieldLabel><FieldLabel label="Status" required><select name="status" required defaultValue={editing?.status ?? 'Draft'} className={inputClass}><option>Active</option><option>Draft</option><option>Needs review</option><option>Expired</option></select></FieldLabel><FieldLabel label="Description"><textarea name="description" rows={3} defaultValue={editing?.description} className={`${inputClass} h-auto py-3 sm:col-span-2`} /></FieldLabel><div className="sm:col-span-2"><p className="mb-2 text-sm font-medium text-text">Select Products / SKUs <span className="text-error">*</span></p><div className="grid gap-2 rounded-xl border border-border p-3 sm:grid-cols-2">{catalogPricingProducts.map((product) => <label key={product.sku} className="flex items-center gap-2 text-sm text-text"><input type="checkbox" name="skus" value={product.sku} defaultChecked={editing?.skus.includes(product.sku)} className="size-4 accent-primary" />{product.label} <span className="text-xs text-muted">({product.sku})</span></label>)}</div></div><div className="sm:col-span-2"><p className="mb-2 text-sm font-medium text-text">Assign Partners</p><div className="grid gap-2 rounded-xl border border-border p-3 sm:grid-cols-2">{catalogPricingPartners.map((partner) => <label key={partner} className="flex items-center gap-2 text-sm text-text"><input type="checkbox" name="partners" value={partner} defaultChecked={editing?.assignedPartnerNames.includes(partner)} className="size-4 accent-primary" />{partner}</label>)}</div></div><div className="sm:col-span-2"><FormActions onCancel={() => setDialogOpen(false)} submitLabel={editing ? 'Save changes' : 'Create price list'} /></div></form></FormDialog>
    <ConfirmDeleteDialog open={Boolean(deleteRow)} label={deleteRow?.name ?? ''} onClose={() => setDeleteRow(null)} onConfirm={() => { if (deleteRow) { setRows((current) => current.filter((row) => row.id !== deleteRow.id)); setNotice(`${deleteRow.name} was deleted.`); } setDeleteRow(null); }} />
  </div></div>;
}

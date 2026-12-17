'use client';

import { useMemo, useState } from 'react';
import { Edit3, MoreHorizontal, Plus, Upload } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@trustlon/design-system/components';
import { Field } from '@/components/Field';
import { PageHeader } from '@/components/shell/PageHeader';
import { CatalogCard, CatalogToolbar, DownloadButton, EmptyState, FormDialog, Notice, SelectControl, StatusBadge, inputClass, primaryButton, secondaryButton } from './CatalogShared';
import { catalogProducts, type CatalogProduct, type CatalogStatus } from './catalog-data';

const categories = ['Skin care', 'Sun care', 'Gift sets', 'Travel', 'Bath'];
const brands = ['Trustlon Skin', 'Pure Daily', 'Trustlon Living'];
const statuses: CatalogStatus[] = ['Active', 'Draft', 'Needs review'];

const money = (value: number) => `₹${value.toLocaleString('en-IN')}`;

export function MasterCatalogModule() {
  const [rows, setRows] = useState(catalogProducts);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState<CatalogProduct | null>(null);
  const [notice, setNotice] = useState('');

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesQuery = !query || [row.name, row.sku, row.brand, row.category].some((value) => value.toLowerCase().includes(query));
      return matchesQuery && (!category || row.category === category) && (!brand || row.brand === brand) && (!status || row.status === status);
    });
  }, [rows, search, category, brand, status]);

  const columns: DataTableColumn<CatalogProduct>[] = [
    { key: 'image', header: 'Product image', width: 92, minWidth: 92, flex: 0, sortable: false, cell: (row) => <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-xs font-bold text-primary" aria-label={`${row.name} image`}>{row.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span> },
    { key: 'name', header: 'Product name', minWidth: 220, primary: true, cell: (row) => <div><span className="block font-semibold text-text">{row.name}</span><span className="mt-0.5 block text-xs text-muted">{row.description}</span></div>, sortValue: (row) => row.name },
    { key: 'sku', header: 'SKU', minWidth: 130, cell: (row) => <span className="font-mono text-xs text-muted">{row.sku}</span> },
    { key: 'brand', header: 'Brand', minWidth: 130, cell: (row) => row.brand },
    { key: 'category', header: 'Category', minWidth: 120, cell: (row) => row.category },
    { key: 'variants', header: 'Variants', width: 100, minWidth: 100, flex: 0, align: 'end', cell: (row) => row.variants, sortValue: (row) => row.variants },
    { key: 'mrp', header: 'MRP', width: 110, minWidth: 110, flex: 0, align: 'end', cell: (row) => money(row.mrp), sortValue: (row) => row.mrp },
    { key: 'status', header: 'Status', minWidth: 130, cell: (row) => <StatusBadge status={row.status} />, sortValue: (row) => row.status },
    { key: 'updated', header: 'Last updated', minWidth: 130, cell: (row) => <span className="text-sm text-muted">{row.updated}</span> },
    { key: 'actions', header: '', width: 78, minWidth: 78, flex: 0, sortable: false, cell: (row) => <button type="button" onClick={() => setEditing(row)} aria-label={`Edit ${row.name}`} className="grid size-9 place-items-center rounded-lg text-muted transition hover:bg-primary-soft hover:text-primary"><Edit3 size={16} aria-hidden="true" /></button> },
  ];

  const saveProduct = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') ?? '').trim();
    const sku = String(form.get('sku') ?? '').trim().toUpperCase();
    if (!name || !sku) return;
    const product: CatalogProduct = {
      id: editing?.id ?? `p-${Date.now()}`,
      name,
      sku,
      brand: String(form.get('brand') ?? 'Trustlon Skin'),
      category: String(form.get('category') ?? 'Skin care'),
      variants: Number(form.get('variants') ?? 1),
      mrp: Number(form.get('mrp') ?? 0),
      status: String(form.get('status') ?? 'Draft') as CatalogStatus,
      updated: 'Just now',
      description: editing?.description ?? 'New catalog product',
    };
    setRows((current) => editing ? current.map((row) => row.id === editing.id ? product : row) : [product, ...current]);
    setEditing(null);
    setNotice(editing ? 'Product updated in the local catalog.' : 'Product added to the local catalog.');
  };

  return <><PageHeader pathname="/dashboard/catalog/master" /><div className="grid gap-6"><div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between"><div><p className="text-sm text-muted">Manage approved products, variants, and channel-ready catalog content.</p></div><div className="flex flex-wrap gap-2"><button type="button" onClick={() => setEditing({ id: '', name: '', sku: '', brand: 'Trustlon Skin', category: 'Skin care', variants: 1, mrp: 0, status: 'Draft', updated: '', description: '' })} className={primaryButton}><Plus size={17} aria-hidden="true" />Add product</button><button type="button" onClick={() => setNotice('Import workspace is ready for a CSV or XLSX file.')} className={secondaryButton}><Upload size={16} aria-hidden="true" />Import</button><DownloadButton onClick={() => setNotice('A catalog export has been prepared locally.')}>Export</DownloadButton></div></div>{notice && <Notice onDismiss={() => setNotice('')}>{notice}</Notice>}<CatalogCard title="Master catalog" description={`${filteredRows.length} products shown · Changes are local mock data`}><CatalogToolbar search={search} onSearch={setSearch} searchPlaceholder="Search products, SKU, brand or category"><SelectControl label="Category" value={category} onChange={setCategory} options={categories} /><SelectControl label="Brand" value={brand} onChange={setBrand} options={brands} /><SelectControl label="Status" value={status} onChange={setStatus} options={statuses} /></CatalogToolbar><div className="mt-5 min-w-0">{filteredRows.length ? <DataTable columns={columns} rows={filteredRows} rowKey={(row) => row.id} caption="Master catalog" pagination pageSize={8} /> : <EmptyState title="No products found" description="Try clearing a filter or add a new product to the master catalog." action={<button type="button" onClick={() => { setSearch(''); setCategory(''); setBrand(''); setStatus(''); }} className={`${secondaryButton} mt-4`}>Clear filters</button>} />}</div></CatalogCard></div><FormDialog open={Boolean(editing)} title={editing?.id ? 'Edit product' : 'Add product'} onClose={() => setEditing(null)}><form onSubmit={saveProduct} className="grid gap-4"><div className="grid gap-4 sm:grid-cols-2"><Field label="Product name" name="name" defaultValue={editing?.name} required placeholder="e.g. Hydration Serum" /><Field label="SKU" name="sku" defaultValue={editing?.sku} required placeholder="TL-SERUM-009" /><Field label="MRP" name="mrp" type="number" min="0" defaultValue={editing?.mrp} required /><Field label="Variants" name="variants" type="number" min="1" defaultValue={editing?.variants} required /></div><div className="grid gap-4 sm:grid-cols-2"><label className="grid gap-2"><span className="text-sm font-semibold text-text">Brand</span><select name="brand" defaultValue={editing?.brand} className={inputClass}>{brands.map((option) => <option key={option}>{option}</option>)}</select></label><label className="grid gap-2"><span className="text-sm font-semibold text-text">Category</span><select name="category" defaultValue={editing?.category} className={inputClass}>{categories.map((option) => <option key={option}>{option}</option>)}</select></label></div><label className="grid gap-2"><span className="text-sm font-semibold text-text">Status</span><select name="status" defaultValue={editing?.status} className={inputClass}>{statuses.map((option) => <option key={option}>{option}</option>)}</select></label><div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => setEditing(null)} className={secondaryButton}>Cancel</button><button type="submit" className={primaryButton}>{editing?.id ? 'Save changes' : 'Add product'}</button></div></form></FormDialog></>;
}

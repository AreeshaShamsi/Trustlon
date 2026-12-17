'use client';

import { useMemo, useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@trustlon/design-system/components';
import { Field } from '@/components/Field';
import { PageHeader } from '@/components/shell/PageHeader';
import { CatalogCard, CatalogToolbar, EmptyState, FormDialog, Notice, SelectControl, StatusBadge, inputClass, primaryButton, secondaryButton } from './CatalogShared';
import { attributeSeed, categorySeed, type CatalogCategory } from './catalog-data';

const categoryStatuses: Array<CatalogCategory['status']> = ['Active', 'Draft'];

export function CategoriesAttributesModule() {
  const [rows, setRows] = useState(categorySeed);
  const [attributes, setAttributes] = useState(attributeSeed);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState<CatalogCategory | null>(null);
  const [attributeName, setAttributeName] = useState('');
  const [notice, setNotice] = useState('');
  const filteredRows = useMemo(() => rows.filter((row) => (!search || `${row.name} ${row.parent}`.toLowerCase().includes(search.toLowerCase())) && (!status || row.status === status)), [rows, search, status]);
  const columns: DataTableColumn<CatalogCategory>[] = [
    { key: 'name', header: 'Category name', minWidth: 190, primary: true, cell: (row) => <div className="flex items-center gap-2"><span className="text-muted">{row.parent !== 'All products' ? '└' : '•'}</span><span className="font-semibold text-text">{row.name}</span></div>, sortValue: (row) => row.name },
    { key: 'parent', header: 'Parent category', minWidth: 150, cell: (row) => <span className="text-muted">{row.parent}</span> },
    { key: 'products', header: 'Products', width: 110, minWidth: 110, flex: 0, align: 'end', cell: (row) => row.products, sortValue: (row) => row.products },
    { key: 'attributes', header: 'Attributes', minWidth: 220, cell: (row) => <div className="flex flex-wrap gap-1">{row.attributes.map((attribute) => <span key={attribute} className="rounded-pill bg-bg px-2 py-1 text-[11px] text-muted">{attribute}</span>)}</div> },
    { key: 'status', header: 'Status', minWidth: 110, cell: (row) => <StatusBadge status={row.status} /> },
    { key: 'updated', header: 'Last updated', minWidth: 130, cell: (row) => <span className="text-sm text-muted">{row.updated}</span> },
    { key: 'actions', header: '', width: 100, minWidth: 100, flex: 0, sortable: false, cell: (row) => <div className="flex gap-1"><button type="button" onClick={() => setEditing(row)} aria-label={`Edit ${row.name}`} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-primary-soft hover:text-primary"><Edit3 size={16} aria-hidden="true" /></button><button type="button" onClick={() => { setRows((current) => current.filter((entry) => entry.id !== row.id)); setNotice(`${row.name} was removed from the local catalog.`); }} aria-label={`Delete ${row.name}`} className="grid size-9 place-items-center rounded-lg text-muted hover:bg-error-soft hover:text-error"><Trash2 size={16} aria-hidden="true" /></button></div> },
  ];
  const saveCategory = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') ?? '').trim();
    if (!name) return;
    const category: CatalogCategory = { id: editing?.id ?? `cat-${Date.now()}`, name, parent: String(form.get('parent') ?? 'All products'), products: editing?.products ?? 0, attributes: String(form.get('attributes') ?? '').split(',').map((item) => item.trim()).filter(Boolean), status: String(form.get('status') ?? 'Draft') as CatalogCategory['status'], updated: 'Just now' };
    setRows((current) => editing?.id ? current.map((row) => row.id === editing.id ? category : row) : [category, ...current]);
    setEditing(null);
    setNotice(editing?.id ? 'Category updated in the local catalog.' : 'Category added to the local catalog.');
  };
  const addAttribute = () => { const value = attributeName.trim(); if (!value || attributes.includes(value)) return; setAttributes((current) => [...current, value]); setAttributeName(''); setNotice(`${value} is now available as a category attribute.`); };
  return <><PageHeader pathname="/dashboard/catalog/categories" /><div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]"><div className="grid min-w-0 gap-6"><div className="flex flex-wrap justify-end gap-2"><button type="button" onClick={() => setEditing({ id: '', name: '', parent: 'All products', products: 0, attributes: [], status: 'Draft', updated: '' })} className={primaryButton}><Plus size={17} aria-hidden="true" />Add category</button></div>{notice && <Notice onDismiss={() => setNotice('')}>{notice}</Notice>}<CatalogCard title="Categories" description={`${filteredRows.length} categories shown · Hierarchy and attributes are local mock data`}><CatalogToolbar search={search} onSearch={setSearch} searchPlaceholder="Search categories"><SelectControl label="Status" value={status} onChange={setStatus} options={categoryStatuses} /></CatalogToolbar><div className="mt-5">{filteredRows.length ? <DataTable columns={columns} rows={filteredRows} rowKey={(row) => row.id} caption="Categories" pagination pageSize={8} /> : <EmptyState title="No categories found" description="Try a different search or create a new category." />}</div></CatalogCard></div><CatalogCard title="Attributes" description="Reusable fields for category and variant setup" action={<span className="rounded-pill bg-primary-soft px-2 py-1 text-xs font-semibold text-primary">{attributes.length}</span>}><div className="flex gap-2"><input value={attributeName} onChange={(event) => setAttributeName(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') addAttribute(); }} placeholder="Add attribute" aria-label="New attribute" className={inputClass} /><button type="button" onClick={addAttribute} aria-label="Add attribute" className={`${primaryButton} w-11 shrink-0 px-0`}><Plus size={17} aria-hidden="true" /></button></div><div className="mt-4 grid gap-2">{attributes.map((attribute) => <div key={attribute} className="flex items-center justify-between rounded-xl border border-border bg-bg px-3 py-2 text-sm"><span className="font-medium text-text">{attribute}</span><button type="button" onClick={() => setAttributes((current) => current.filter((entry) => entry !== attribute))} aria-label={`Remove ${attribute}`} className="text-xs font-semibold text-muted hover:text-error">Remove</button></div>)}</div></CatalogCard></div><FormDialog open={Boolean(editing)} title={editing?.id ? 'Edit category' : 'Add category'} onClose={() => setEditing(null)}><form onSubmit={saveCategory} className="grid gap-4"><Field label="Category name" name="name" defaultValue={editing?.name} required placeholder="e.g. Hair care" /><label className="grid gap-2"><span className="text-sm font-semibold text-text">Parent category</span><select name="parent" defaultValue={editing?.parent} className={inputClass}><option>All products</option><option>Lifestyle</option><option>Skin care</option><option>Hair care</option></select></label><Field label="Attributes" name="attributes" defaultValue={editing?.attributes.join(', ')} placeholder="Size, Colour, Material" helper="Separate attributes with commas." /><label className="grid gap-2"><span className="text-sm font-semibold text-text">Status</span><select name="status" defaultValue={editing?.status} className={inputClass}>{categoryStatuses.map((option) => <option key={option}>{option}</option>)}</select></label><div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => setEditing(null)} className={secondaryButton}>Cancel</button><button type="submit" className={primaryButton}>{editing?.id ? 'Save changes' : 'Add category'}</button></div></form></FormDialog></>;
}

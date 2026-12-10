'use client';

import Link from 'next/link';
import { MoreHorizontal, MoreVertical, PackageOpen, Search } from 'lucide-react';
import { useState } from 'react';
import { DataTable } from '@trustlon/design-system/components';
import { profileRequests, type SubDealer, type SubDealerStatus } from '@/lib/sub-dealers';

const inputClass =
  'h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-text outline-none transition focus:border-focus focus:ring-4 focus:ring-focus/20';
const buttonClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50';
const secondaryClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-text transition hover:bg-primary-soft';
const statusStyles: Record<SubDealerStatus | 'Verified' | 'Rejected', string> = {
  Active: 'bg-success-soft text-success',
  Pending: 'bg-warning-soft text-warning',
  Paused: 'bg-primary-soft text-primary',
  Suspended: 'bg-error-soft text-error',
  Verified: 'bg-success-soft text-success',
  Rejected: 'bg-error-soft text-error',
};

function Status({ value }: { value: string }) {
  return (
    <span
      className={`inline-flex min-h-7 items-center rounded-pill px-2.5 text-xs font-semibold ${statusStyles[value as keyof typeof statusStyles] ?? 'bg-bg text-muted'}`}
    >
      {value}
    </span>
  );
}

function Section({ title, action, children, className = '' }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-card border border-border bg-surface p-5 shadow-card sm:p-6 ${className}`}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="font-heading text-lg font-semibold text-panel-deep">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function ActionMenu({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="relative">
      <summary aria-label={label} className="grid size-9 cursor-pointer list-none place-items-center rounded-lg text-muted hover:bg-primary-soft">
        <MoreVertical size={18} />
      </summary>
      <div className="absolute right-0 top-full z-30 mt-1 w-52 rounded-xl border border-border bg-surface p-1 shadow-card">
        {children}
      </div>
    </details>
  );
}

function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="grid min-h-40 place-items-center text-center text-muted">
      <PackageOpen size={24} />
      <p className="mt-2 font-semibold text-text">{title}</p>
      <p className="mt-1 text-sm">{text}</p>
    </div>
  );
}

export function SubDealerOverviewTables({
  dealers,
  onStatus,
}: {
  dealers: SubDealer[];
  onStatus: (dealer: SubDealer, status: SubDealerStatus) => void;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'All' | SubDealerStatus>('All');
  const [page, setPage] = useState(1);
  const [requests, setRequests] = useState([...profileRequests]);
  const pageSize = 4;
  const recent = dealers
    .filter((dealer) => {
      const text = `${dealer.id} ${dealer.business}`.toLowerCase();
      return (!query || text.includes(query.toLowerCase())) && (filter === 'All' || dealer.status === filter);
    })
    .sort((a, b) => new Date(b.registered).getTime() - new Date(a.registered).getTime());
  const pages = Math.max(1, Math.ceil(recent.length / pageSize));
  const rows = recent.slice((page - 1) * pageSize, page * pageSize);
  const requestType = (field: string) =>
    field.toLowerCase().includes('address')
      ? 'Address verification'
      : field.toLowerCase().includes('gst') || field.toLowerCase().includes('pan')
        ? 'KYC verification'
        : 'Profile update';
  const updateRequest = (id: string, status: 'Approved' | 'Rejected') =>
    setRequests((current) => current.map((request) => (request.id === id ? { ...request, status } : request)));

  return (
    <div className="mt-6 grid gap-6 xl:grid-cols-2">
      <Section title="Recently added sub dealers" action={<Link href="/dashboard/sub-dealers/all" className="text-sm font-semibold text-primary">View all</Link>}>
        <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_150px]">
          <label className="relative block">
            <Search size={16} className="absolute left-3 top-3 text-muted" />
            <input className={`${inputClass} pl-9`} value={query} onChange={(event) => { setPage(1); setQuery(event.target.value); }} placeholder="Search name or ID" />
          </label>
          <select className={inputClass} value={filter} onChange={(event) => { setPage(1); setFilter(event.target.value as 'All' | SubDealerStatus); }}>
            <option>All</option><option>Active</option><option>Pending</option><option>Paused</option><option>Suspended</option>
          </select>
        </div>
        <DataTable
          caption="Recently added sub dealers"
          rows={rows}
          rowKey={(dealer) => dealer.id}
          columns={[
            { key: 'id', header: 'Sub dealer ID', cell: (dealer) => dealer.id },
            { key: 'business', header: 'Business name', primary: true, cell: (dealer) => dealer.business },
            { key: 'registered', header: 'Registration date', cell: (dealer) => dealer.registered },
            { key: 'location', header: 'Location', cell: (dealer) => `${dealer.city}, ${dealer.state} ${dealer.pin}` },
            { key: 'status', header: 'Status', cell: (dealer) => <Status value={dealer.status} /> },
            {
              key: 'actions', header: 'Actions', sortable: false, cell: (dealer) => (
                <ActionMenu label={`Actions for ${dealer.business}`}>
                  <Link href={`/dashboard/sub-dealers/profile/${dealer.id}`} className="menu-item">View details</Link>
                  <Link href={`/dashboard/sub-dealers/profile/${dealer.id}`} className="menu-item">Edit sub dealer</Link>
                  <Link href={`/dashboard/sub-dealers/profile/${dealer.id}`} className="menu-item">View assigned products</Link>
                  <Link href={`/dashboard/orders?subDealer=${dealer.id}`} className="menu-item">View orders</Link>
                  <button className="menu-item" onClick={() => onStatus(dealer, dealer.status === 'Active' ? 'Paused' : 'Active')}>{dealer.status === 'Active' ? 'Pause account' : 'Activate account'}</button>
                  <button className="menu-item text-error" onClick={() => { if (window.confirm(`Suspend ${dealer.business}?`)) onStatus(dealer, 'Suspended'); }}>Suspend account</button>
                </ActionMenu>
              ),
            },
          ]}
          empty={<Empty title="No recently added sub dealers" text="No live records match the selected filters." />}
        />
        <div className="mt-4 flex items-center justify-between text-xs text-muted"><span>{recent.length} records</span><div className="flex items-center gap-2"><button disabled={page === 1} className={secondaryClass} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {pages}</span><button disabled={page >= pages} className={secondaryClass} onClick={() => setPage(page + 1)}>Next</button></div></div>
      </Section>
      <Section title="Pending approvals" action={<Link href="/dashboard/sub-dealers/requests" className="text-sm font-semibold text-primary">View queue</Link>}>
        <DataTable
          caption="Pending approvals"
          rows={requests}
          rowKey={(request) => request.id}
          columns={[
            { key: 'dealer', header: 'Sub dealer', primary: true, cell: (request) => <span>{request.dealer}<span className="block text-xs font-normal text-muted">{request.id}</span></span> },
            { key: 'type', header: 'Request type', cell: (request) => requestType(request.field) },
            { key: 'date', header: 'Request date', cell: (request) => request.date },
            { key: 'status', header: 'Status', cell: (request) => <Status value={request.status} /> },
            { key: 'actions', header: 'Actions', sortable: false, cell: (request) => <ActionMenu label={`Actions for ${request.dealer}`}><button className="menu-item" onClick={() => window.alert(`Reviewing ${request.id}`)}>Review request</button><Link href="/dashboard/sub-dealers/requests" className="menu-item">View details</Link><button disabled={request.status !== 'Pending'} className="menu-item" onClick={() => { if (window.confirm(`Approve ${request.id}?`)) updateRequest(request.id, 'Approved'); }}>Approve request</button><button disabled={request.status !== 'Pending'} className="menu-item text-error" onClick={() => { if (window.confirm(`Reject ${request.id}?`)) updateRequest(request.id, 'Rejected'); }}>Reject request</button></ActionMenu> },
          ]}
          empty={<Empty title="No pending approvals" text="There are no profile or verification requests to review." />}
        />
      </Section>
    </div>
  );
}

export function AllSubDealersTable({
  dealers,
  query,
  setQuery,
  filter,
  setFilter,
  sort,
  setSort,
  page,
  setPage,
  onStatus,
}: {
  dealers: SubDealer[];
  query: string;
  setQuery: (value: string) => void;
  filter: 'All' | SubDealerStatus;
  setFilter: (value: 'All' | SubDealerStatus) => void;
  sort: 'date' | 'performance';
  setSort: (value: 'date' | 'performance') => void;
  page: number;
  setPage: (value: number) => void;
  onStatus: (dealer: SubDealer, status: SubDealerStatus) => void;
}) {
  const pageSize = 4;
  const pages = Math.max(1, Math.ceil(dealers.length / pageSize));
  const rows = dealers.slice((page - 1) * pageSize, page * pageSize);
  return (
    <Section className="w-full" title="All sub dealers" action={<Link href="/dashboard/sub-dealers/create" className={buttonClass}>Add new sub dealer</Link>}>
      <div className="mb-5 grid gap-3 lg:grid-cols-[1fr_180px_180px]"><input className={inputClass} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, ID, mobile or GSTIN" /><select className={inputClass} value={filter} onChange={(event) => setFilter(event.target.value as 'All' | SubDealerStatus)}><option>All</option><option>Active</option><option>Pending</option><option>Paused</option><option>Suspended</option></select><select className={inputClass} value={sort} onChange={(event) => setSort(event.target.value as 'date' | 'performance')}><option value="date">Newest first</option><option value="performance">Performance</option></select></div>
      <DataTable
        caption="All sub dealers"
        rows={rows}
        rowKey={(dealer) => dealer.id}
        columns={[
          { key: 'business', header: 'Sub dealer', primary: true, cell: (dealer) => <span>{dealer.business}<span className="mt-1 block text-xs text-muted">{dealer.id} · {dealer.type}</span></span> },
          { key: 'owner', header: 'Owner and contact', cell: (dealer) => <span>{dealer.owner}<span className="block text-xs text-muted">{dealer.mobile}</span><span className="block text-xs text-muted">{dealer.email}</span></span> },
          { key: 'gstin', header: 'GSTIN', cell: (dealer) => <span>{dealer.gstin}<span className="mt-1 block"><Status value={dealer.gstStatus} /></span></span> },
          { key: 'location', header: 'Location', cell: (dealer) => `${dealer.city}, ${dealer.state} ${dealer.pin}` },
          { key: 'skus', header: 'SKUs', align: 'end', sortValue: (dealer) => dealer.skus, cell: (dealer) => dealer.skus },
          { key: 'orders', header: 'Orders', align: 'end', sortValue: (dealer) => dealer.orders, cell: (dealer) => dealer.orders.toLocaleString('en-IN') },
          { key: 'status', header: 'Status', cell: (dealer) => <Status value={dealer.status} /> },
          { key: 'registered', header: 'Registered', cell: (dealer) => dealer.registered },
          { key: 'actions', header: 'Actions', sortable: false, cell: (dealer) => <ActionMenu label={`Actions for ${dealer.business}`}><Link className="menu-item" href={`/dashboard/sub-dealers/profile/${dealer.id}`}>View profile</Link><button className="menu-item" onClick={() => onStatus(dealer, dealer.status === 'Active' ? 'Paused' : 'Active')}>{dealer.status === 'Active' ? 'Pause account' : 'Activate account'}</button><button className="menu-item text-error" onClick={() => { if (window.confirm(`Suspend ${dealer.business}?`)) onStatus(dealer, 'Suspended'); }}>Suspend account</button><Link className="menu-item" href={`/dashboard/orders?subDealer=${dealer.id}`}>View orders</Link></ActionMenu> },
        ]}
        empty={<Empty title="No matching sub dealers" text="No live records match these filters." />}
      />
      <div className="mt-5 flex items-center justify-between text-sm text-muted"><span>Showing {rows.length} of {dealers.length}</span><div className="flex items-center gap-2"><button disabled={page === 1} className={secondaryClass} onClick={() => setPage(Math.max(1, page - 1))}>Previous</button><span>Page {page} of {pages}</span><button disabled={page >= pages} className={secondaryClass} onClick={() => setPage(Math.min(pages, page + 1))}>Next</button></div></div>
    </Section>
  );
}

export function SubDealerRequestsTable({ onNotice }: { onNotice: (message: string) => void }) {
  return (
    <Section title="Profile update requests">
      <DataTable
        caption="Profile update requests"
        rows={profileRequests}
        rowKey={(request) => request.id}
        columns={[
          { key: 'dealer', header: 'Sub dealer', primary: true, cell: (request) => <span>{request.dealer}<span className="block text-xs text-muted">{request.id}</span></span> },
          { key: 'field', header: 'Requested field', cell: (request) => request.field },
          { key: 'oldValue', header: 'Existing value', cell: (request) => request.oldValue },
          { key: 'newValue', header: 'New value', cell: (request) => request.newValue },
          { key: 'date', header: 'Date', cell: (request) => request.date },
          { key: 'status', header: 'Status', cell: (request) => <Status value={request.status} /> },
          { key: 'actions', header: 'Actions', sortable: false, cell: (request) => <div className="flex gap-2"><button className={secondaryClass} disabled={request.status !== 'Pending'} onClick={() => onNotice(`${request.dealer} request approved in this demo queue.`)}>Approve</button><button className="min-h-11 rounded-xl px-3 text-sm font-semibold text-error hover:bg-error-soft" disabled={request.status !== 'Pending'} onClick={() => onNotice(`${request.dealer} request rejected with admin remarks required.`)}>Reject</button></div> },
        ]}
      />
    </Section>
  );
}

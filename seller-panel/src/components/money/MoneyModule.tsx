'use client';

import { useState } from 'react';
import { Download, Eye, FileText, Plus, Receipt } from 'lucide-react';
import { DataTable, Dialog, type DataTableColumn } from '@trustlon/design-system/components';
import { PageHeader } from '@/components/shell/PageHeader';
import {
  CatalogCard,
  FormDialog,
  Notice,
  primaryButton,
  secondaryButton,
  inputClass,
} from '@/components/catalog/CatalogShared';
import {
  PricingFormError,
  PricingSummary,
} from '@/components/catalog-pricing/CatalogPricingShared';
import {
  codRows,
  creditNotes,
  invoices,
  ledger,
  money,
  payouts,
  receivables,
  type CodRow,
  type CreditNote,
  type Invoice,
  type LedgerRow,
  type Payout,
  type Receivable,
} from '@/lib/money';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

type View = 'payouts' | 'cod' | 'receivables' | 'invoices';
const fieldClass = inputClass;
function Badge({ value }: { value: string }) {
  const tone = ['Settled', 'Reconciled', 'Paid', 'Issued'].includes(value)
    ? 'bg-success-soft text-success'
    : ['Discrepancy', 'Overdue', 'On hold'].includes(value)
      ? 'bg-error-soft text-error'
      : 'bg-warning-soft text-warning';
  return (
    <span className={`inline-flex rounded-pill px-2.5 py-1 text-xs font-semibold ${tone}`}>
      {value}
    </span>
  );
}
function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-bg p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-sm font-semibold text-text">{value}</p>
    </div>
  );
}
function ExportButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className={secondaryButton} onClick={onClick}>
      <Download size={16} />
      {label}
    </button>
  );
}
function Detail({
  open,
  title,
  children,
  onClose,
}: {
  open: boolean;
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} title={title} onClose={onClose} className="max-w-xl bg-surface text-text">
      {children}
      <div className="mt-6 flex justify-end">
        <button type="button" className={secondaryButton} onClick={onClose}>
          Close
        </button>
      </div>
    </Dialog>
  );
}
function downloadCsv(filename: string, rows: string[][]) {
  const blob = new Blob(
    [rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n')],
    { type: 'text/csv' },
  );
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function PayoutsPage() {
  const [tab, setTab] = useState<'ledger' | 'payouts'>('ledger');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [detail, setDetail] = useState<LedgerRow | Payout | null>(null);
  const [notice, setNotice] = useState('');
  const filteredLedger = ledger.filter(
    (row) =>
      `${row.id} ${row.orderId} ${row.seller}`.toLowerCase().includes(query.toLowerCase()) &&
      (status === 'All' || row.status === status),
  );
  const filteredPayouts = payouts.filter(
    (row) =>
      `${row.id} ${row.seller}`.toLowerCase().includes(query.toLowerCase()) &&
      (status === 'All' || row.status === status),
  );
  const doExport = () => {
    downloadCsv('trustlon-ledger.csv', [
      ['Transaction ID', 'Order ID', 'Seller', 'Gross', 'Seller payable', 'Status'],
      ...ledger.map((row) => [
        row.id,
        row.orderId,
        row.seller,
        String(row.gross),
        String(row.sellerPayable),
        row.status,
      ]),
    ]);
    setNotice('Ledger report downloaded locally.');
  };
  const columns: DataTableColumn<LedgerRow>[] = [
    { key: 'id', header: 'Transaction ID', primary: true, cell: (r) => r.id },
    { key: 'order', header: 'Order ID', cell: (r) => r.orderId },
    { key: 'seller', header: 'Seller', cell: (r) => r.seller },
    {
      key: 'gross',
      header: 'Gross amount',
      align: 'end',
      sortValue: (r) => r.gross,
      cell: (r) => money(r.gross),
    },
    { key: 'commission', header: 'Commission', align: 'end', cell: (r) => money(r.commission) },
    { key: 'brand', header: 'Brand share', align: 'end', cell: (r) => money(r.brandShare) },
    { key: 'payable', header: 'Seller payable', align: 'end', cell: (r) => money(r.sellerPayable) },
    { key: 'date', header: 'Date', cell: (r) => r.date },
    { key: 'status', header: 'Status', cell: (r) => <Badge value={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      sortable: false,
      cell: (r) => (
        <button
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary"
          onClick={() => setDetail(r)}
        >
          <Eye size={15} />
          View
        </button>
      ),
    },
  ];
  const payoutColumns: DataTableColumn<Payout>[] = [
    { key: 'id', header: 'Payout ID', primary: true, cell: (r) => r.id },
    { key: 'seller', header: 'Seller', cell: (r) => r.seller },
    { key: 'bank', header: 'Bank account', cell: (r) => r.bank },
    {
      key: 'amount',
      header: 'Amount',
      align: 'end',
      sortValue: (r) => r.amount,
      cell: (r) => money(r.amount),
    },
    { key: 'date', header: 'Payout date', cell: (r) => r.date },
    { key: 'method', header: 'Method', cell: (r) => r.method },
    { key: 'status', header: 'Status', cell: (r) => <Badge value={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      sortable: false,
      cell: (r) => (
        <button className="text-sm font-semibold text-primary" onClick={() => setDetail(r)}>
          Details
        </button>
      ),
    },
  ];
  return (
    <>
      <PageHeader pathname="/dashboard/money/payouts" />
      <div className="grid gap-6">
        <PricingSummary
          items={[
            {
              label: 'Transaction value',
              value: money(ledger.reduce((sum, row) => sum + row.gross, 0)),
              detail: 'Current settlement window',
            },
            {
              label: 'Seller payables',
              value: money(ledger.reduce((sum, row) => sum + row.sellerPayable, 0)),
              detail: 'Net after commission',
            },
            {
              label: 'Pending payouts',
              value: money(
                payouts
                  .filter((r) => r.status === 'Pending')
                  .reduce((sum, row) => sum + row.amount, 0),
              ),
              detail: 'Awaiting processing',
            },
            {
              label: 'Completed payouts',
              value: payouts.filter((r) => r.status === 'Settled').length,
              detail: 'Payout transactions',
            },
          ]}
        />
        {notice && <Notice onDismiss={() => setNotice('')}>{notice}</Notice>}
        <CatalogCard
          title="Split ledger and payouts"
          description="Review settlement splits and payout history. Financial actions in this preview do not transfer funds."
          action={<ExportButton label="Export report" onClick={doExport} />}
        >
          <div className="mb-5 flex flex-wrap gap-2 border-b border-border pb-5">
            <button
              className={tab === 'ledger' ? primaryButton : secondaryButton}
              onClick={() => setTab('ledger')}
            >
              Transaction ledger
            </button>
            <button
              className={tab === 'payouts' ? primaryButton : secondaryButton}
              onClick={() => setTab('payouts')}
            >
              Payout history
            </button>
          </div>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <input
              className={fieldClass}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search transaction, order or seller"
            />
            <select
              className={`${fieldClass} sm:max-w-48`}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option>All</option>
              <option>Settled</option>
              <option>Pending</option>
              <option>On hold</option>
            </select>
          </div>
          {tab === 'ledger' ? (
            <DataTable
              columns={columns}
              rows={filteredLedger}
              rowKey={(r) => r.id}
              caption="Transaction ledger"
              pagination
              pageSize={8}
            />
          ) : (
            <DataTable
              columns={payoutColumns}
              rows={filteredPayouts}
              rowKey={(r) => r.id}
              caption="Payout history"
              pagination
              pageSize={8}
            />
          )}
        </CatalogCard>
      </div>
      <Detail
        open={Boolean(detail)}
        title={
          tab === 'ledger'
            ? `Transaction · ${(detail as LedgerRow | null)?.id ?? ''}`
            : `Payout · ${(detail as Payout | null)?.id ?? ''}`
        }
        onClose={() => setDetail(null)}
      >
        {detail &&
          ('gross' in detail ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Info label="Order / seller" value={`${detail.orderId} · ${detail.seller}`} />
              <Info label="Gross order amount" value={money(detail.gross)} />
              <Info label="Platform commission" value={money(detail.commission)} />
              <Info label="Brand share" value={money(detail.brandShare)} />
              <Info label="Seller payable" value={money(detail.sellerPayable)} />
              <Info label="Settlement" value={`${detail.status} · ${detail.date}`} />
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <Info label="Seller" value={detail.seller} />
              <Info label="Bank account" value={detail.bank} />
              <Info label="Amount" value={money(detail.amount)} />
              <Info label="Method / date" value={`${detail.method} · ${detail.date}`} />
              <Info label="Status" value={detail.status} />
            </div>
          ))}
      </Detail>
    </>
  );
}

function CodPage() {
  const [rows, setRows] = useState(codRows);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [detail, setDetail] = useState<CodRow | null>(null);
  const [confirm, setConfirm] = useState<CodRow | null>(null);
  const [note, setNote] = useState('');
  const [notice, setNotice] = useState('');
  const filtered = rows.filter(
    (r) =>
      `${r.id} ${r.orderId} ${r.seller} ${r.customer}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (status === 'All' || r.status === status),
  );
  const difference = (r: CodRow) => r.collected - r.expected;
  return (
    <>
      <PageHeader pathname="/dashboard/money/cod" />
      <div className="grid gap-6">
        <PricingSummary
          items={[
            { label: 'COD orders', value: rows.length, detail: 'In the reconciliation window' },
            {
              label: 'Expected amount',
              value: money(rows.reduce((s, r) => s + r.expected, 0)),
              detail: 'Based on order totals',
            },
            {
              label: 'Collected amount',
              value: money(rows.reduce((s, r) => s + r.collected, 0)),
              detail: 'Reported by carriers',
            },
            {
              label: 'Pending reconciliation',
              value: rows.filter((r) => r.status === 'Pending').length,
              detail: 'Awaiting remittance',
            },
            {
              label: 'Discrepancy',
              value: money(Math.abs(rows.reduce((s, r) => s + difference(r), 0))),
              detail: 'Shortage or excess',
            },
          ]}
        />
        {notice && <Notice onDismiss={() => setNotice('')}>{notice}</Notice>}
        <CatalogCard
          title="COD reconciliation"
          description="Compare expected COD values with carrier collections. Marking a row reconciled only updates this frontend preview."
          action={
            <ExportButton
              label="Export report"
              onClick={() => {
                downloadCsv('cod-reconciliation.csv', [
                  ['ID', 'Order', 'Expected', 'Collected', 'Difference', 'Status'],
                  ...rows.map((r) => [
                    r.id,
                    r.orderId,
                    String(r.expected),
                    String(r.collected),
                    String(difference(r)),
                    r.status,
                  ]),
                ]);
                setNotice('COD reconciliation report downloaded locally.');
              }}
            />
          }
        >
          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <input
              className={fieldClass}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search reconciliation, order, seller or customer"
            />
            <select
              className="sm:max-w-48"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option>All</option>
              <option>Pending</option>
              <option>Reconciled</option>
              <option>Discrepancy</option>
            </select>
          </div>
          <DataTable
            columns={[
              { key: 'id', header: 'Reconciliation ID', primary: true, cell: (r) => r.id },
              { key: 'order', header: 'Order ID', cell: (r) => r.orderId },
              {
                key: 'seller',
                header: 'Seller / customer',
                cell: (r) => (
                  <span>
                    {r.seller}
                    <span className="block text-xs font-normal text-muted">{r.customer}</span>
                  </span>
                ),
              },
              { key: 'expected', header: 'Expected', align: 'end', cell: (r) => money(r.expected) },
              {
                key: 'collected',
                header: 'Collected',
                align: 'end',
                cell: (r) => money(r.collected),
              },
              {
                key: 'difference',
                header: 'Difference',
                align: 'end',
                cell: (r) => (
                  <span className={difference(r) === 0 ? 'text-success' : 'text-error'}>
                    {money(difference(r))}
                  </span>
                ),
              },
              { key: 'partner', header: 'Delivery partner', cell: (r) => r.partner },
              { key: 'date', header: 'Collection date', cell: (r) => r.date },
              { key: 'status', header: 'Status', cell: (r) => <Badge value={r.status} /> },
              {
                key: 'actions',
                header: 'Actions',
                sortable: false,
                cell: (r) => (
                  <div className="flex gap-2">
                    <button
                      className="text-sm font-semibold text-primary"
                      onClick={() => setDetail(r)}
                    >
                      View
                    </button>
                    {r.status !== 'Reconciled' && (
                      <button
                        className="text-sm font-semibold text-success"
                        onClick={() => setConfirm(r)}
                      >
                        Reconcile
                      </button>
                    )}
                  </div>
                ),
              },
            ]}
            rows={filtered}
            rowKey={(r) => r.id}
            caption="COD reconciliation"
            pagination
            pageSize={8}
          />
        </CatalogCard>
      </div>
      <Detail open={Boolean(detail)} title={`Reconciliation · ${detail?.id ?? ''}`} onClose={() => setDetail(null)}>
        {detail && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Info label="Order / seller" value={`${detail.orderId} · ${detail.seller}`} />
            <Info label="Customer / carrier" value={`${detail.customer} · ${detail.partner}`} />
            <Info
              label="Expected vs collected"
              value={`${money(detail.expected)} vs ${money(detail.collected)}`}
            />
            <Info label="Difference" value={money(difference(detail))} />
            <Info label="Reason" value={detail.reason || 'No discrepancy'} />
            <label className="sm:col-span-2 grid gap-1.5 text-sm font-medium text-text">
              Reconciliation notes
              <textarea
                value={note || detail.notes}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                className={`${fieldClass} h-auto py-3`}
              />
            </label>
            <button
              className={`${primaryButton} sm:col-span-2`}
              onClick={() => {
                setRows((current) =>
                  current.map((r) => (r.id === detail.id ? { ...r, notes: note || r.notes } : r)),
                );
                setNotice('Reconciliation notes saved locally.');
                setDetail(null);
              }}
            >
              Save notes
            </button>
          </div>
        )}
      </Detail>
      <Dialog
        open={Boolean(confirm)}
        title="Mark as reconciled?"
        onClose={() => setConfirm(null)}
        className="max-w-md bg-surface text-text"
      >
        <p className="text-sm leading-6 text-muted">
          Mark {confirm?.id} as reconciled in this local preview? This does not confirm a real
          remittance.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button className={secondaryButton} onClick={() => setConfirm(null)}>
            Cancel
          </button>
          <button
            className={primaryButton}
            onClick={() => {
              if (confirm)
                setRows((current) =>
                  current.map((r) => (r.id === confirm.id ? { ...r, status: 'Reconciled' } : r)),
                );
              setNotice('COD row marked reconciled locally.');
              setConfirm(null);
            }}
          >
            Confirm
          </button>
        </div>
      </Dialog>
    </>
  );
}

function ReceivablesPage() {
  const [rows, setRows] = useState(receivables);
  const [query, setQuery] = useState('');
  const [bucket, setBucket] = useState('All');
  const [detail, setDetail] = useState<Receivable | null>(null);
  const [payment, setPayment] = useState<Receivable | null>(null);
  const [notice, setNotice] = useState('');
  const filtered = rows.filter(
    (r) =>
      `${r.partner} ${r.invoice}`.toLowerCase().includes(query.toLowerCase()) &&
      (bucket === 'All' || r.bucket === bucket),
  );
  const chart = ['0–30 days', '31–60 days', '61–90 days', 'Above 90 days'].map((name) => ({
    name,
    amount: rows.filter((r) => r.bucket === name).reduce((s, r) => s + r.outstanding, 0),
  }));
  return (
    <>
      <PageHeader pathname="/dashboard/money/receivables" />
      <div className="grid gap-6">
        <PricingSummary
          items={[
            {
              label: 'Total outstanding',
              value: money(rows.reduce((s, r) => s + r.outstanding, 0)),
              detail: 'Across all partners',
            },
            {
              label: 'Current receivables',
              value: money(
                rows.filter((r) => r.daysOverdue === 0).reduce((s, r) => s + r.outstanding, 0),
              ),
              detail: 'Within agreed terms',
            },
            {
              label: 'Overdue receivables',
              value: money(
                rows.filter((r) => r.daysOverdue > 0).reduce((s, r) => s + r.outstanding, 0),
              ),
              detail: 'Past the due date',
            },
            {
              label: 'Collection due',
              value: rows.filter((r) => r.daysOverdue > 0).length,
              detail: 'Accounts requiring follow-up',
            },
          ]}
        />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <CatalogCard
            title="Ageing distribution"
            description="Outstanding balances grouped by days since due date."
          >
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart}>
                  <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis
                    tickFormatter={(value) => `₹${Math.round(value / 1000)}k`}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip formatter={(value) => money(Number(value ?? 0))} />
                  <Bar dataKey="amount" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CatalogCard>
          <CatalogCard title="Collection signal">
            <div className="grid gap-3 text-sm">
              <p className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-success" />
                Current · within terms
              </p>
              <p className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-warning" />
                Approaching due · 0–30 days
              </p>
              <p className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-error" />
                Overdue · requires follow-up
              </p>
            </div>
          </CatalogCard>
        </div>
        <CatalogCard
          title="Receivables ageing"
          description="Record frontend-only payment activity against outstanding invoices."
          action={
            <ExportButton
              label="Export ageing"
              onClick={() => {
                downloadCsv('receivables-ageing.csv', [
                  ['Partner', 'Invoice', 'Outstanding', 'Bucket', 'Status'],
                  ...rows.map((r) => [
                    r.partner,
                    r.invoice,
                    String(r.outstanding),
                    r.bucket,
                    r.status,
                  ]),
                ]);
                setNotice('Ageing report downloaded locally.');
              }}
            />
          }
        >
          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <input
              className={fieldClass}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search partner or invoice"
            />
            <select
              className="sm:max-w-48"
              value={bucket}
              onChange={(e) => setBucket(e.target.value)}
            >
              <option>All</option>
              {chart.map((item) => (
                <option key={item.name}>{item.name}</option>
              ))}
            </select>
          </div>
          <DataTable
            columns={[
              { key: 'partner', header: 'Partner / seller', primary: true, cell: (r) => r.partner },
              { key: 'invoice', header: 'Invoice number', cell: (r) => r.invoice },
              {
                key: 'dates',
                header: 'Invoice / due date',
                cell: (r) => (
                  <span>
                    {r.invoiceDate}
                    <span className="block text-xs text-muted">Due {r.dueDate}</span>
                  </span>
                ),
              },
              {
                key: 'outstanding',
                header: 'Outstanding',
                align: 'end',
                sortValue: (r) => r.outstanding,
                cell: (r) => money(r.outstanding),
              },
              { key: 'days', header: 'Days overdue', align: 'end', cell: (r) => r.daysOverdue },
              { key: 'bucket', header: 'Ageing bucket', cell: (r) => <Badge value={r.bucket} /> },
              { key: 'status', header: 'Payment status', cell: (r) => <Badge value={r.status} /> },
              {
                key: 'actions',
                header: 'Actions',
                sortable: false,
                cell: (r) => (
                  <div className="flex gap-2">
                    <button
                      className="text-sm font-semibold text-primary"
                      onClick={() => setDetail(r)}
                    >
                      View
                    </button>
                    <button
                      className="text-sm font-semibold text-success"
                      onClick={() => setPayment(r)}
                    >
                      Record payment
                    </button>
                  </div>
                ),
              },
            ]}
            rows={filtered}
            rowKey={(r) => r.id}
            caption="Receivables ageing"
            pagination
            pageSize={8}
          />
        </CatalogCard>
      </div>
      {notice && (
        <div className="fixed bottom-6 right-6 z-30 rounded-xl border border-success bg-success-soft px-4 py-3 text-sm text-success shadow-card">
          {notice}
        </div>
      )}
      <Detail open={Boolean(detail)} title={`Receivable · ${detail?.invoice ?? ''}`} onClose={() => setDetail(null)}>
        {detail && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Info label="Partner" value={detail.partner} />
            <Info
              label="Invoice / due date"
              value={`${detail.invoiceDate} · due ${detail.dueDate}`}
            />
            <Info label="Outstanding" value={money(detail.outstanding)} />
            <Info label="Ageing" value={`${detail.bucket} · ${detail.daysOverdue} days overdue`} />
            <Info label="Payment status" value={detail.status} />
            <Info label="History" value="No additional payment history in local preview" />
          </div>
        )}
      </Detail>
      <Dialog
        open={Boolean(payment)}
        title="Record payment"
        onClose={() => setPayment(null)}
        className="max-w-md bg-surface text-text"
      >
        <p className="text-sm leading-6 text-muted">
          Record a frontend-only payment against {payment?.invoice}. No accounting or bank system is
          updated.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button className={secondaryButton} onClick={() => setPayment(null)}>
            Cancel
          </button>
          <button
            className={primaryButton}
            onClick={() => {
              if (payment)
                setRows((current) =>
                  current.map((r) =>
                    r.id === payment.id
                      ? { ...r, outstanding: 0, status: 'Paid', daysOverdue: 0 }
                      : r,
                  ),
                );
              setNotice('Payment recorded locally for preview purposes.');
              setPayment(null);
            }}
          >
            Record payment
          </button>
        </div>
      </Dialog>
    </>
  );
}

function InvoicesPage() {
  const [tab, setTab] = useState<'invoices' | 'credits'>('invoices');
  const [query, setQuery] = useState('');
  const [detail, setDetail] = useState<Invoice | CreditNote | null>(null);
  const [creditOpen, setCreditOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [credits, setCredits] = useState(creditNotes);
  const [error, setError] = useState('');
  const invoiceRows = invoices.filter((r) =>
    `${r.id} ${r.partner}`.toLowerCase().includes(query.toLowerCase()),
  );
  const creditRows = credits.filter((r) =>
    `${r.id} ${r.partner} ${r.invoice}`.toLowerCase().includes(query.toLowerCase()),
  );
  const createCredit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const partner = String(form.get('partner') ?? '').trim();
    const amount = Number(form.get('amount'));
    const reason = String(form.get('reason') ?? '').trim();
    if (!partner || !amount || amount <= 0 || !reason) {
      setError('Enter a partner, positive amount, and credit reason.');
      return;
    }
    setCredits((current) => [
      {
        id: `CN-2026-${50 + current.length}`,
        invoice: String(form.get('invoice')),
        partner,
        date: '15 Dec 2026',
        reason,
        amount,
        status: 'Draft',
      },
      ...current,
    ]);
    setCreditOpen(false);
    setError('');
    setNotice('Credit note created as a local draft.');
  };
  return (
    <>
      <PageHeader pathname="/dashboard/money/invoices" />
      <div className="grid gap-6">
        <PricingSummary
          items={[
            { label: 'Total invoices', value: invoices.length, detail: 'Generated this period' },
            {
              label: 'Paid invoices',
              value: invoices.filter((r) => r.status === 'Paid').length,
              detail: 'Fully settled',
            },
            {
              label: 'Pending invoices',
              value: invoices.filter((r) => r.status !== 'Paid').length,
              detail: 'Require collection',
            },
            {
              label: 'Total credit notes',
              value: credits.length,
              detail: 'Issued and draft adjustments',
            },
          ]}
        />
        <CatalogCard
          title="Invoices and credit notes"
          description="Preview financial documents and create frontend-only credit note drafts."
          action={
            <button
              className={primaryButton}
              onClick={() => {
                setError('');
                setCreditOpen(true);
              }}
            >
              <Plus size={17} />
              Create credit note
            </button>
          }
        >
          <div className="mb-5 flex flex-wrap gap-2 border-b border-border pb-5">
            <button
              className={tab === 'invoices' ? primaryButton : secondaryButton}
              onClick={() => setTab('invoices')}
            >
              <FileText size={16} />
              Invoices
            </button>
            <button
              className={tab === 'credits' ? primaryButton : secondaryButton}
              onClick={() => setTab('credits')}
            >
              <Receipt size={16} />
              Credit notes
            </button>
          </div>
          <div className="mb-5">
            <input
              className={fieldClass}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                tab === 'invoices' ? 'Search invoice or partner' : 'Search credit note or partner'
              }
            />
          </div>
          {tab === 'invoices' ? (
            <DataTable
              columns={[
                { key: 'id', header: 'Invoice number', primary: true, cell: (r) => r.id },
                { key: 'partner', header: 'Partner / seller', cell: (r) => r.partner },
                {
                  key: 'dates',
                  header: 'Invoice / due date',
                  cell: (r) => (
                    <span>
                      {r.invoiceDate}
                      <span className="block text-xs text-muted">Due {r.dueDate}</span>
                    </span>
                  ),
                },
                {
                  key: 'amount',
                  header: 'Invoice amount',
                  align: 'end',
                  cell: (r) => money(r.amount),
                },
                { key: 'tax', header: 'Tax amount', align: 'end', cell: (r) => money(r.tax) },
                {
                  key: 'outstanding',
                  header: 'Outstanding',
                  align: 'end',
                  cell: (r) => money(r.outstanding),
                },
                {
                  key: 'status',
                  header: 'Payment status',
                  cell: (r) => <Badge value={r.status} />,
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  sortable: false,
                  cell: (r) => (
                    <div className="flex gap-2">
                      <button
                        className="text-sm font-semibold text-primary"
                        onClick={() => setDetail(r)}
                      >
                        Preview
                      </button>
                      <button
                        className="text-sm font-semibold text-primary"
                        onClick={() => {
                          downloadCsv(`${r.id}.csv`, [
                            ['Invoice', 'Partner', 'Amount', 'Tax', 'Outstanding'],
                            [
                              r.id,
                              r.partner,
                              String(r.amount),
                              String(r.tax),
                              String(r.outstanding),
                            ],
                          ]);
                          setNotice('Invoice document data downloaded locally.');
                        }}
                      >
                        Download
                      </button>
                    </div>
                  ),
                },
              ]}
              rows={invoiceRows}
              rowKey={(r) => r.id}
              caption="Invoices"
              pagination
              pageSize={8}
            />
          ) : (
            <DataTable
              columns={[
                { key: 'id', header: 'Credit note', primary: true, cell: (r) => r.id },
                { key: 'invoice', header: 'Original invoice', cell: (r) => r.invoice },
                { key: 'partner', header: 'Partner', cell: (r) => r.partner },
                { key: 'date', header: 'Credit date', cell: (r) => r.date },
                { key: 'reason', header: 'Reason', cell: (r) => r.reason },
                {
                  key: 'amount',
                  header: 'Credit amount',
                  align: 'end',
                  cell: (r) => money(r.amount),
                },
                { key: 'status', header: 'Status', cell: (r) => <Badge value={r.status} /> },
                {
                  key: 'actions',
                  header: 'Actions',
                  sortable: false,
                  cell: (r) => (
                    <button
                      className="text-sm font-semibold text-primary"
                      onClick={() => setDetail(r)}
                    >
                      Preview
                    </button>
                  ),
                },
              ]}
              rows={creditRows}
              rowKey={(r) => r.id}
              caption="Credit notes"
              pagination
              pageSize={8}
            />
          )}
        </CatalogCard>
      </div>
      {notice && (
        <div className="fixed bottom-6 right-6 z-30 rounded-xl border border-success bg-success-soft px-4 py-3 text-sm text-success shadow-card">
          {notice}
        </div>
      )}
      <Detail open={Boolean(detail)} title="Document preview" onClose={() => setDetail(null)}>
        {detail &&
          ('tax' in detail ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Info label="Invoice" value={detail.id} />
              <Info label="Partner" value={detail.partner} />
              <Info label="Invoice amount" value={money(detail.amount)} />
              <Info label="Tax amount" value={money(detail.tax)} />
              <Info label="Outstanding" value={money(detail.outstanding)} />
              <Info label="Status" value={detail.status} />
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <Info label="Credit note" value={detail.id} />
              <Info label="Original invoice" value={detail.invoice} />
              <Info label="Partner" value={detail.partner} />
              <Info label="Reason" value={detail.reason} />
              <Info label="Credit amount" value={money(detail.amount)} />
              <Info label="Status" value={detail.status} />
            </div>
          ))}
      </Detail>
      <FormDialog open={creditOpen} title="Create credit note" onClose={() => setCreditOpen(false)}>
        <form onSubmit={createCredit} className="grid gap-4">
          {error && <PricingFormError>{error}</PricingFormError>}
          <label className="grid gap-1.5 text-sm font-medium text-text">
            Partner
            <input name="partner" className={fieldClass} placeholder="Partner name" />
          </label>
          <label className="grid gap-1.5 text-sm font-medium text-text">
            Original invoice
            <select name="invoice" className={fieldClass}>
              {invoices.map((r) => (
                <option key={r.id}>{r.id}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-medium text-text">
            Credit amount
            <input name="amount" type="number" min="1" className={fieldClass} />
          </label>
          <label className="grid gap-1.5 text-sm font-medium text-text">
            Credit reason
            <textarea name="reason" rows={3} className={`${fieldClass} h-auto py-3`} />
          </label>
          <div className="flex justify-end gap-3">
            <button type="button" className={secondaryButton} onClick={() => setCreditOpen(false)}>
              Cancel
            </button>
            <button type="submit" className={primaryButton}>
              Create draft
            </button>
          </div>
        </form>
      </FormDialog>
    </>
  );
}

export function MoneyModule({ view }: { view: View }) {
  return view === 'payouts' ? (
    <PayoutsPage />
  ) : view === 'cod' ? (
    <CodPage />
  ) : view === 'receivables' ? (
    <ReceivablesPage />
  ) : (
    <InvoicesPage />
  );
}

import { PageHeader } from '@/components/shell/PageHeader';
const steps = [
  'Basic details',
  'Channel and territory',
  'Pricing and commission',
  'Review and provision',
];
export default function CreatePartnerPage() {
  return (
    <>
      <PageHeader pathname="/dashboard/partners/create" />
      <section className="rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
        <p className="text-sm font-semibold text-muted">Managed provisioning wizard</p>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {steps.map((step, index) => (
            <div key={step} className="relative">
              <div className="flex items-center gap-3">
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold ${index === 0 ? 'bg-primary text-on-primary' : 'bg-primary-soft text-primary'}`}
                >
                  {index + 1}
                </span>
                <span className="text-sm font-semibold text-text">{step}</span>
              </div>
              {index < steps.length - 1 && (
                <span
                  className="absolute left-9 top-4 hidden h-px w-full bg-border md:block"
                  aria-hidden="true"
                />
              )}
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-2xl border border-dashed border-border-strong bg-bg p-6 text-sm text-muted">
          Partner details and approval controls will appear here when provisioning is enabled.
        </div>
      </section>
    </>
  );
}

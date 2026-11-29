import { INCLUDED_USD, currentPeriod, formatMoney, invoices, nextInvoiceDate, type InvoiceStatus } from '../data'

const statusColor: Record<InvoiceStatus, string> = {
  Paid: 'var(--good)',
  Processing: 'var(--warn)',
}

export function Billing({ query }: { query: string }) {
  const used = currentPeriod.spend / INCLUDED_USD
  const remaining = INCLUDED_USD - currentPeriod.spend
  const needle = query.trim().toLowerCase()
  const rows = invoices.filter((invoice) => {
    if (!needle) return true
    return [invoice.id, invoice.period, invoice.status, invoice.issued].join(' ').toLowerCase().includes(needle)
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 lg:grid-cols-3">
        <article className="rounded-xl border border-[var(--line)] bg-[var(--panel)] px-4 py-4 lg:col-span-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[12px] font-medium text-[var(--muted)]">Current period</h2>
              <p className="mt-2 text-[28px] leading-none font-medium tracking-[-0.03em]">
                {formatMoney(currentPeriod.spend)}
              </p>
            </div>
            <span className="rounded-md border border-[var(--line)] px-2 py-1 text-[12px] text-[var(--muted)]">Scale</span>
          </div>
          <div className="mt-4 h-1 overflow-hidden rounded-full bg-[var(--track)]">
            <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${Math.min(used * 100, 100)}%` }} />
          </div>
          <p className="mt-2 text-[12px] text-[var(--muted)]">
            {(used * 100).toFixed(1)}% of {formatMoney(INCLUDED_USD)} included
            {remaining >= 0
              ? ` · ${formatMoney(remaining)} remaining`
              : ` · ${formatMoney(Math.abs(remaining))} over included usage`}
            . Next invoice {nextInvoiceDate()}.
          </p>
        </article>
        <article className="rounded-xl border border-[var(--line)] bg-[var(--panel)] px-4 py-4">
          <h2 className="text-[12px] font-medium text-[var(--muted)]">Payment method</h2>
          <p className="mt-3 text-[15px] font-medium">Visa ·· 4242</p>
          <p className="mt-1 text-[12px] text-[var(--muted)]">Expires 08/28</p>
          <p className="mt-3 text-[12px] text-[var(--muted)]">Maya Chen · northwind-ai</p>
        </article>
      </div>

      <section className="rounded-xl border border-[var(--line)] bg-[var(--panel)]">
        <div className="border-b border-[var(--line)] px-4 py-3">
          <h2 className="text-[13px] font-medium">Invoices</h2>
          <p className="mt-0.5 text-[12px] text-[var(--muted)]">
            {rows.length} invoice{rows.length === 1 ? '' : 's'}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[13px]">
            <thead className="text-[12px] text-[var(--muted)]">
              <tr className="border-b border-[var(--line)]">
                <th className="px-4 py-2 font-medium">Invoice</th>
                <th className="px-3 py-2 font-medium">Period</th>
                <th className="px-3 py-2 font-medium">Issued</th>
                <th className="px-3 py-2 font-medium">Amount</th>
                <th className="px-4 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-[var(--muted)]">
                    No invoices match this search.
                  </td>
                </tr>
              ) : (
                rows.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-[var(--line)] last:border-0 hover:bg-[var(--hover)]">
                    <td className="px-4 py-2.5 font-mono text-[12px]">{invoice.id}</td>
                    <td className="px-3 py-2.5">{invoice.period}</td>
                    <td className="px-3 py-2.5 text-[var(--muted)]">{invoice.issued}</td>
                    <td className="px-3 py-2.5">{formatMoney(invoice.amount)}</td>
                    <td className="px-4 py-2.5">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full" style={{ background: statusColor[invoice.status] }} />
                        {invoice.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

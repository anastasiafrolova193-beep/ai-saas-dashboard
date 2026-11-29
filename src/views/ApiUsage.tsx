import { UsageChart } from '../components/UsageChart'
import { allocate, currentPeriod, formatCompact, formatMoney, formatNumber, modelMix } from '../data'

export function ApiUsage({ query }: { query: string }) {
  const shares = modelMix.map((model) => model.share)
  const requests = allocate(currentPeriod.requests, shares)
  const tokens = allocate(currentPeriod.tokens, shares)
  const spend = allocate(currentPeriod.spend, shares)
  const needle = query.trim().toLowerCase()
  const rows = modelMix
    .map((model, index) => ({ ...model, requests: requests[index], tokens: tokens[index], spend: spend[index] }))
    .filter((model) => !needle || model.name.toLowerCase().includes(needle))

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="p95 latency" value="428 ms" note="Trailing 24 hours" />
        <Stat label="Error rate" value="0.37%" note="Trailing 24 hours" />
        <Stat label="Cache hit rate" value="18.4%" note="Prompt cache, 24 hours" />
      </div>
      <UsageChart />
      <section className="rounded-xl border border-[var(--line)] bg-[var(--panel)]">
        <div className="border-b border-[var(--line)] px-4 py-3">
          <h2 className="text-[13px] font-medium">Model mix</h2>
          <p className="mt-0.5 text-[12px] text-[var(--muted)]">Share of the last 30 days, allocated from the usage estimate.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-[13px]">
            <thead className="text-[12px] text-[var(--muted)]">
              <tr className="border-b border-[var(--line)]">
                <th className="px-4 py-2 font-medium">Model</th>
                <th className="px-3 py-2 font-medium">Requests</th>
                <th className="px-3 py-2 font-medium">Tokens</th>
                <th className="px-3 py-2 font-medium">Spend</th>
                <th className="px-3 py-2 font-medium">p50</th>
                <th className="px-4 py-2 font-medium">Errors</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[var(--muted)]">
                    No models match this search.
                  </td>
                </tr>
              ) : (
                rows.map((model) => (
                  <tr key={model.name} className="border-b border-[var(--line)] last:border-0">
                    <td className="px-4 py-2.5">
                      <div>{model.name}</div>
                      <div className="mt-1.5 h-1 w-28 overflow-hidden rounded-full bg-[var(--track)]">
                        <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${model.share * 100}%` }} />
                      </div>
                    </td>
                    <td className="px-3 py-2.5">{formatNumber(model.requests)}</td>
                    <td className="px-3 py-2.5">{formatCompact(model.tokens)}</td>
                    <td className="px-3 py-2.5">{formatMoney(model.spend)}</td>
                    <td className="px-3 py-2.5 text-[var(--muted)]">{formatNumber(model.latencyMs)} ms</td>
                    <td className="px-4 py-2.5 text-[var(--muted)]">{(model.errorRate * 100).toFixed(2)}%</td>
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

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <article className="rounded-xl border border-[var(--line)] bg-[var(--panel)] px-4 py-3.5">
      <h2 className="text-[12px] font-medium text-[var(--muted)]">{label}</h2>
      <p className="mt-2 text-[28px] leading-none font-medium tracking-[-0.03em]">{value}</p>
      <p className="mt-2 text-[12px] text-[var(--muted)]">{note}</p>
    </article>
  )
}

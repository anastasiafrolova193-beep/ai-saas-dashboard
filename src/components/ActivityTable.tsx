import { ChevronDown, ChevronUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  activity,
  formatAgo,
  formatCompact,
  formatMoney,
  spendOf,
  type Activity,
  type RequestStatus,
} from '../data'

const statuses: { id: 'all' | RequestStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'succeeded', label: 'Succeeded' },
  { id: 'rate_limited', label: 'Rate limited' },
  { id: 'failed', label: 'Failed' },
]

type SortKey = 'tokens' | 'cost' | 'time'

const statusLabel: Record<RequestStatus, string> = {
  succeeded: 'Succeeded',
  rate_limited: 'Rate limited',
  failed: 'Failed',
}

const statusColor: Record<RequestStatus, string> = {
  succeeded: 'var(--good)',
  rate_limited: 'var(--warn)',
  failed: 'var(--bad)',
}

export function ActivityTable({ query }: { query: string }) {
  const [status, setStatus] = useState<(typeof statuses)[number]['id']>('all')
  const [model, setModel] = useState('all')
  const [sortKey, setSortKey] = useState<SortKey>('time')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const models = useMemo(() => ['all', ...new Set(activity.map((item) => item.model))], [])

  const searched = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return activity.filter((item) => {
      const matchesModel = model === 'all' || item.model === model
      if (!matchesModel) return false
      if (!needle) return true
      return [item.id, item.endpoint, item.model, item.key, statusLabel[item.status]]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    })
  }, [model, query])

  const counts = {
    all: searched.length,
    succeeded: searched.filter((item) => item.status === 'succeeded').length,
    rate_limited: searched.filter((item) => item.status === 'rate_limited').length,
    failed: searched.filter((item) => item.status === 'failed').length,
  }

  const rows = searched
    .filter((item) => status === 'all' || item.status === status)
    .sort((a, b) => compare(a, b, sortKey, sortDir))

  function toggleSort(next: SortKey) {
    if (sortKey === next) {
      setSortDir((dir) => (dir === 'asc' ? 'desc' : 'asc'))
      return
    }
    setSortKey(next)
    setSortDir('desc')
  }

  return (
    <section className="rounded-xl border border-[var(--line)] bg-[var(--panel)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3">
        <div>
          <h2 className="text-[13px] font-medium">Recent activity</h2>
          <p className="mt-0.5 text-[12px] text-[var(--muted)]">
            {rows.length} request{rows.length === 1 ? '' : 's'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-[var(--line)] p-0.5" role="group" aria-label="Status">
            {statuses.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={status === item.id}
                onClick={() => setStatus(item.id)}
                className={`h-6 rounded-md px-2 text-[12px] ${
                  status === item.id ? 'bg-[var(--hover)] font-medium text-[var(--ink)]' : 'text-[var(--muted)]'
                }`}
              >
                {item.label}
                <span className="ml-1 text-[var(--faint)]">{counts[item.id]}</span>
              </button>
            ))}
          </div>
          <label className="sr-only" htmlFor="model-filter">
            Model
          </label>
          <select
            id="model-filter"
            value={model}
            onChange={(event) => setModel(event.target.value)}
            className="h-7 rounded-lg border border-[var(--line)] bg-[var(--panel)] px-2 text-[12px] text-[var(--ink)]"
          >
            {models.map((item) => (
              <option key={item} value={item}>
                {item === 'all' ? 'All models' : item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-[13px]">
          <thead className="text-[12px] text-[var(--muted)]">
            <tr className="border-b border-[var(--line)]">
              <th className="px-4 py-2 font-medium">Request</th>
              <th className="px-3 py-2 font-medium">Model</th>
              <th className="px-3 py-2 font-medium">Key</th>
              <th className="px-3 py-2 font-medium">
                <SortButton label="Tokens" active={sortKey === 'tokens'} dir={sortDir} onClick={() => toggleSort('tokens')} />
              </th>
              <th className="px-3 py-2 font-medium">
                <SortButton label="Cost" active={sortKey === 'cost'} dir={sortDir} onClick={() => toggleSort('cost')} />
              </th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="px-4 py-2 font-medium">
                <SortButton label="When" active={sortKey === 'time'} dir={sortDir} onClick={() => toggleSort('time')} />
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[13px] text-[var(--muted)]">
                  No requests match these filters.
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const tokens = row.input + row.output
                const cost = row.status === 'succeeded' ? spendOf(row.input, row.output) : 0
                return (
                  <tr key={row.id} className="border-b border-[var(--line)] last:border-0 hover:bg-[var(--hover)]">
                    <td className="px-4 py-2.5">
                      <div>{row.endpoint}</div>
                      <div className="font-mono text-[11px] text-[var(--faint)]">{row.id}</div>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{row.model}</td>
                    <td className="px-3 py-2.5 font-mono text-[12px] text-[var(--muted)]">{row.key}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{formatCompact(tokens)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{formatMoney(cost)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full" style={{ background: statusColor[row.status] }} />
                        {statusLabel[row.status]}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-[var(--muted)]">{formatAgo(row.at)}</td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function compare(a: Activity, b: Activity, key: SortKey, dir: 'asc' | 'desc') {
  const sign = dir === 'asc' ? 1 : -1
  if (key === 'time') return (a.at - b.at) * sign
  if (key === 'tokens') return (a.input + a.output - (b.input + b.output)) * sign
  const costA = a.status === 'succeeded' ? spendOf(a.input, a.output) : 0
  const costB = b.status === 'succeeded' ? spendOf(b.input, b.output) : 0
  return (costA - costB) * sign
}

function SortButton({
  label,
  active,
  dir,
  onClick,
}: {
  label: string
  active: boolean
  dir: 'asc' | 'desc'
  onClick: () => void
}) {
  const Icon = dir === 'asc' ? ChevronUp : ChevronDown
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1 font-medium">
      {label}
      {active && <Icon size={12} strokeWidth={1.75} />}
    </button>
  )
}

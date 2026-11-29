import { motion } from 'framer-motion'
import { ActivityTable } from '../components/ActivityTable'
import { UsageChart } from '../components/UsageChart'
import {
  INCLUDED_USD,
  currentPeriod,
  delta,
  formatCompact,
  formatDelta,
  formatMoney,
  formatNumber,
  previousPeriod,
} from '../data'

const cards = [
  {
    label: 'Tokens',
    value: formatCompact(currentPeriod.tokens),
    change: formatDelta(delta(currentPeriod.tokens, previousPeriod.tokens)),
    detail: 'vs prior 30 days',
  },
  {
    label: 'Estimated spend',
    value: formatMoney(currentPeriod.spend),
    change: formatDelta(delta(currentPeriod.spend, previousPeriod.spend)),
    detail: 'vs prior 30 days',
    allowance: currentPeriod.spend / INCLUDED_USD,
  },
  {
    label: 'Requests',
    value: formatNumber(currentPeriod.requests),
    change: formatDelta(delta(currentPeriod.requests, previousPeriod.requests)),
    detail: 'vs prior 30 days',
  },
]

export function Overview({ query }: { query: string }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 md:grid-cols-3">
        {cards.map((card, index) => (
          <motion.article
            key={card.label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: index * 0.04 }}
            className="rounded-xl border border-[var(--line)] bg-[var(--panel)] px-4 py-3.5"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[12px] font-medium text-[var(--muted)]">{card.label}</h2>
              <span className="text-[11px] text-[var(--faint)]">30 days</span>
            </div>
            <p className="mt-2 text-[28px] leading-none font-medium tracking-[-0.03em]">{card.value}</p>
            <p className="mt-2 text-[12px] text-[var(--muted)]">
              <span className="text-[var(--ink)]">{card.change}</span> {card.detail}
            </p>
            {card.allowance !== undefined && (
              <div className="mt-3">
                <div className="h-1 overflow-hidden rounded-full bg-[var(--track)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent)]"
                    style={{ width: `${Math.min(card.allowance * 100, 100)}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[12px] text-[var(--muted)]">
                  {(card.allowance * 100).toFixed(1)}% of {formatMoney(INCLUDED_USD)} included
                </p>
              </div>
            )}
          </motion.article>
        ))}
      </div>
      <UsageChart />
      <ActivityTable query={query} />
    </div>
  )
}

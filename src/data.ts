export type ViewId = 'overview' | 'usage' | 'billing' | 'settings'

export type RangeId = 7 | 30 | 90

export type RequestStatus = 'succeeded' | 'rate_limited' | 'failed'

export type DayPoint = {
  date: Date
  input: number
  output: number
  requests: number
}

export type Activity = {
  id: string
  endpoint: string
  model: string
  key: string
  input: number
  output: number
  status: RequestStatus
  at: number
}

export const INCLUDED_USD = 1900
export const INPUT_USD_PER_TOKEN = 2.5 / 1_000_000
export const OUTPUT_USD_PER_TOKEN = 10 / 1_000_000

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildSeries(): DayPoint[] {
  const rand = mulberry32(20261127)
  const end = new Date()
  end.setHours(12, 0, 0, 0)
  const days: DayPoint[] = []

  for (let i = 0; i < 90; i++) {
    const date = new Date(end)
    date.setDate(end.getDate() - (89 - i))
    const dow = date.getDay()
    const weekend = dow === 0 || dow === 6 ? 0.62 : 1
    const wave = 0.86 + 0.14 * Math.sin(i / 6.2)
    const noise = 0.9 + rand() * 0.22
    const input = 12_200_000 * weekend * wave * noise
    const output = input * (0.25 + rand() * 0.07)
    const requests = Math.round(((input + output) / 2350) * (0.92 + rand() * 0.16))
    days.push({ date, input, output, requests })
  }

  return days
}

export const usageSeries = buildSeries()

export function spendOf(input: number, output: number) {
  return input * INPUT_USD_PER_TOKEN + output * OUTPUT_USD_PER_TOKEN
}

export function totals(points: DayPoint[]) {
  const input = points.reduce((sum, point) => sum + point.input, 0)
  const output = points.reduce((sum, point) => sum + point.output, 0)
  const requests = points.reduce((sum, point) => sum + point.requests, 0)
  return {
    input,
    output,
    tokens: input + output,
    requests,
    spend: spendOf(input, output),
  }
}

export const currentPeriod = totals(usageSeries.slice(-30))
export const previousPeriod = totals(usageSeries.slice(-60, -30))

export function delta(current: number, previous: number) {
  if (previous === 0) return 0
  return (current - previous) / previous
}

const now = Date.now()
const minute = 60_000
const hour = 60 * minute

export const activity: Activity[] = [
  {
    id: 'req_9k2m1a',
    endpoint: '/v1/chat/completions',
    model: 'GPT-4.1',
    key: 'key_support',
    input: 18420,
    output: 906,
    status: 'succeeded',
    at: now - 2 * minute,
  },
  {
    id: 'req_1c8qpd',
    endpoint: '/v1/responses',
    model: 'Claude Sonnet 4',
    key: 'key_prod',
    input: 42110,
    output: 2388,
    status: 'succeeded',
    at: now - 6 * minute,
  },
  {
    id: 'req_77hn2e',
    endpoint: '/v1/embeddings',
    model: 'text-embedding-3-large',
    key: 'key_index',
    input: 802440,
    output: 0,
    status: 'succeeded',
    at: now - 11 * minute,
  },
  {
    id: 'req_b40ks9',
    endpoint: '/v1/chat/completions',
    model: 'o3',
    key: 'key_ci',
    input: 12880,
    output: 1640,
    status: 'rate_limited',
    at: now - 18 * minute,
  },
  {
    id: 'req_m3p0aa',
    endpoint: '/v1/responses',
    model: 'GPT-4.1',
    key: 'key_prod',
    input: 96040,
    output: 4112,
    status: 'succeeded',
    at: now - 27 * minute,
  },
  {
    id: 'req_e91ltk',
    endpoint: '/v1/chat/completions',
    model: 'Gemini 2.5 Pro',
    key: 'key_support',
    input: 2204,
    output: 86,
    status: 'failed',
    at: now - 41 * minute,
  },
  {
    id: 'req_4qd8cw',
    endpoint: '/v1/responses',
    model: 'Claude Sonnet 4',
    key: 'key_batch',
    input: 2_480_000,
    output: 186400,
    status: 'succeeded',
    at: now - 1.4 * hour,
  },
  {
    id: 'req_u2n7hr',
    endpoint: '/v1/chat/completions',
    model: 'GPT-4.1',
    key: 'key_prod',
    input: 33410,
    output: 1904,
    status: 'succeeded',
    at: now - 2.1 * hour,
  },
  {
    id: 'req_0sa6yp',
    endpoint: '/v1/embeddings',
    model: 'text-embedding-3-large',
    key: 'key_index',
    input: 1_204_880,
    output: 0,
    status: 'succeeded',
    at: now - 3.6 * hour,
  },
  {
    id: 'req_k8dw3m',
    endpoint: '/v1/responses',
    model: 'o3',
    key: 'key_ci',
    input: 54020,
    output: 6220,
    status: 'succeeded',
    at: now - 5.2 * hour,
  },
  {
    id: 'req_p5ce1q',
    endpoint: '/v1/chat/completions',
    model: 'Gemini 2.5 Pro',
    key: 'key_support',
    input: 8900,
    output: 740,
    status: 'succeeded',
    at: now - 8.4 * hour,
  },
  {
    id: 'req_n6tb8d',
    endpoint: '/v1/responses',
    model: 'Claude Sonnet 4',
    key: 'key_prod',
    input: 15020,
    output: 0,
    status: 'failed',
    at: now - 14 * hour,
  },
]

export const modelMix = [
  { name: 'GPT-4.1', share: 0.41, latencyMs: 640, errorRate: 0.0031 },
  { name: 'Claude Sonnet 4', share: 0.24, latencyMs: 780, errorRate: 0.0022 },
  { name: 'o3', share: 0.13, latencyMs: 2140, errorRate: 0.0084 },
  { name: 'Gemini 2.5 Pro', share: 0.12, latencyMs: 540, errorRate: 0.0018 },
  { name: 'text-embedding-3-large', share: 0.1, latencyMs: 86, errorRate: 0.0004 },
] as const

export type InvoiceStatus = 'Paid' | 'Processing'

export const invoices: {
  id: string
  period: string
  issued: string
  amount: number
  status: InvoiceStatus
}[] = [
  { id: 'INV-2048', period: 'Oct 2026', issued: 'Nov 1, 2026', amount: 1900, status: 'Processing' },
  { id: 'INV-2041', period: 'Sep 2026', issued: 'Oct 1, 2026', amount: 2144.18, status: 'Paid' },
  { id: 'INV-2033', period: 'Aug 2026', issued: 'Sep 1, 2026', amount: 1760.4, status: 'Paid' },
  { id: 'INV-2026', period: 'Jul 2026', issued: 'Aug 1, 2026', amount: 1988.12, status: 'Paid' },
  { id: 'INV-2019', period: 'Jun 2026', issued: 'Jul 1, 2026', amount: 1642.55, status: 'Paid' },
]

export function formatCompact(value: number) {
  const sign = value < 0 ? '-' : ''
  const abs = Math.abs(value)
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}M`
  if (abs >= 10_000) return `${sign}${(abs / 1_000).toFixed(0)}k`
  if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(1)}k`
  return `${sign}${Math.round(abs)}`
}

export function formatNumber(value: number) {
  return Math.round(value).toLocaleString('en-US')
}

export function formatMoney(value: number) {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
  })
}

export function formatDelta(ratio: number) {
  const pct = ratio * 100
  const sign = pct > 0 ? '+' : ''
  return `${sign}${pct.toFixed(1)}%`
}

export function formatAgo(timestamp: number) {
  const seconds = Math.max(1, Math.round((Date.now() - timestamp) / 1000))
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  return `${days}d ago`
}

export function formatDay(date: Date, withWeekday = false) {
  return date.toLocaleDateString('en-US', {
    weekday: withWeekday ? 'short' : undefined,
    month: 'short',
    day: 'numeric',
  })
}

export function nextInvoiceDate() {
  const today = new Date()
  return new Date(today.getFullYear(), today.getMonth() + 1, 1).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function allocate(total: number, shares: readonly number[]) {
  const amounts = shares.map((share) => total * share)
  const drift = total - amounts.reduce((sum, amount) => sum + amount, 0)
  amounts[0] += drift
  return amounts
}

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  formatCompact,
  formatDay,
  formatMoney,
  spendOf,
  totals,
  usageSeries,
  type RangeId,
} from '../data'

const HEIGHT = 248
const RANGES: RangeId[] = [7, 30, 90]

export function UsageChart() {
  const [range, setRange] = useState<RangeId>(30)
  const [width, setWidth] = useState(0)
  const [hover, setHover] = useState<number | null>(null)
  const [pinned, setPinned] = useState<number | null>(null)
  const plotRef = useRef<HTMLDivElement>(null)
  const rawId = useId()
  const gradientId = `usage-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`

  const points = useMemo(() => usageSeries.slice(-range), [range])
  const summary = useMemo(() => totals(points), [points])
  const activeIndex = pinned ?? hover

  useEffect(() => {
    const node = plotRef.current
    if (!node) return
    const observer = new ResizeObserver(() => setWidth(node.clientWidth))
    observer.observe(node)
    setWidth(node.clientWidth)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    setHover(null)
    setPinned(null)
  }, [range])

  useEffect(() => {
    if (pinned === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPinned(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pinned])

  const geo = useMemo(() => {
    const pad = { l: 44, r: 8, t: 16, b: 28 }
    const innerW = Math.max(width - pad.l - pad.r, 0)
    const innerH = HEIGHT - pad.t - pad.b
    const peak = Math.max(...points.map((point) => point.input + point.output), 1)
    const max = peak * 1.12
    const coords = points.map((point, index) => {
      const x = pad.l + (points.length === 1 ? innerW / 2 : (index / (points.length - 1)) * innerW)
      const y = pad.t + innerH - ((point.input + point.output) / max) * innerH
      return { x, y, point }
    })
    return { pad, innerW, innerH, max, coords }
  }, [points, width])

  const ticks = [0, 0.25, 0.5, 0.75, 1]
  const labelIndexes = axisLabels(points.length, range, width)

  function nearest(clientX: number) {
    const node = plotRef.current
    if (!node || geo.coords.length === 0) return 0
    const rect = node.getBoundingClientRect()
    const x = ((clientX - rect.left) / rect.width) * width
    let best = 0
    let dist = Infinity
    geo.coords.forEach((coord, index) => {
      const next = Math.abs(coord.x - x)
      if (next < dist) {
        dist = next
        best = index
      }
    })
    return best
  }

  const active = activeIndex === null ? null : geo.coords[activeIndex]
  const tipLeft = active ? Math.min(Math.max(active.x + 12, 8), Math.max(width - 168, 8)) : 0
  const placeLeft = active ? active.x > width - 180 : false

  return (
    <section className="rounded-xl border border-[var(--line)] bg-[var(--panel)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3">
        <div>
          <h2 className="text-[13px] font-medium">Token usage</h2>
          <p className="mt-0.5 text-[12px] text-[var(--muted)]">
            {formatCompact(summary.tokens)} tokens · {formatMoney(summary.spend)} · last {range} days
          </p>
        </div>
        <div className="flex rounded-lg border border-[var(--line)] p-0.5" role="group" aria-label="Chart range">
          {RANGES.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={range === item}
              onClick={() => setRange(item)}
              className={`h-6 rounded-md px-2 text-[12px] ${
                range === item ? 'bg-[var(--hover)] font-medium text-[var(--ink)]' : 'text-[var(--muted)]'
              }`}
            >
              {item}d
            </button>
          ))}
        </div>
      </div>

      <div ref={plotRef} className="relative">
        {width > 0 && (
          <svg
            width={width}
            height={HEIGHT}
            viewBox={`0 0 ${width} ${HEIGHT}`}
            role="img"
            aria-label={`Token usage over the last ${range} days`}
            className="block cursor-crosshair select-none"
            onMouseMove={(event) => {
              if (pinned !== null) return
              setHover(nearest(event.clientX))
            }}
            onMouseLeave={() => setHover(null)}
            onClick={(event) => {
              const index = nearest(event.clientX)
              setPinned((current) => (current === index ? null : index))
            }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {ticks.map((tick) => {
              const y = geo.pad.t + geo.innerH - tick * geo.innerH
              return (
                <g key={tick}>
                  <line
                    x1={geo.pad.l}
                    x2={width - geo.pad.r}
                    y1={y}
                    y2={y}
                    stroke="var(--line)"
                    strokeDasharray="2 4"
                  />
                  <text x={geo.pad.l - 8} y={y + 3} textAnchor="end" fill="var(--faint)" fontSize="11">
                    {formatCompact(geo.max * tick)}
                  </text>
                </g>
              )
            })}
            <path d={areaPath(geo.coords, geo.pad.t + geo.innerH)} fill={`url(#${gradientId})`} />
            <path
              d={linePath(geo.coords)}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.75"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {labelIndexes.map((index) => {
              const coord = geo.coords[index]
              if (!coord) return null
              return (
                <text
                  key={coord.point.date.toISOString()}
                  x={coord.x}
                  y={HEIGHT - 8}
                  textAnchor={index === 0 ? 'start' : index === geo.coords.length - 1 ? 'end' : 'middle'}
                  fill="var(--faint)"
                  fontSize="11"
                >
                  {formatDay(coord.point.date)}
                </text>
              )
            })}
            {active && (
              <g>
                <line
                  x1={active.x}
                  x2={active.x}
                  y1={geo.pad.t}
                  y2={geo.pad.t + geo.innerH}
                  stroke="var(--faint)"
                  strokeDasharray="2 3"
                />
                <circle cx={active.x} cy={active.y} r="3.5" fill="var(--panel)" stroke="var(--accent)" strokeWidth="1.75" />
              </g>
            )}
          </svg>
        )}
        {active && (
          <div
            className="pointer-events-none absolute z-10 w-[156px] rounded-lg border border-[var(--line)] bg-[var(--panel)] px-2.5 py-2"
            style={{
              left: placeLeft ? Math.max(active.x - 168, 8) : tipLeft,
              top: Math.max(active.y - 28, 12),
            }}
          >
            <div className="text-[12px] font-medium">{formatDay(active.point.date, true)}</div>
            <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-[12px]">
              <dt className="text-[var(--muted)]">Input</dt>
              <dd className="text-right">{formatCompact(active.point.input)}</dd>
              <dt className="text-[var(--muted)]">Output</dt>
              <dd className="text-right">{formatCompact(active.point.output)}</dd>
              <dt className="text-[var(--muted)]">Est.</dt>
              <dd className="text-right">{formatMoney(spendOf(active.point.input, active.point.output))}</dd>
            </dl>
            {pinned !== null && <div className="mt-1.5 text-[10px] text-[var(--faint)]">Pinned · Esc to release</div>}
          </div>
        )}
      </div>
    </section>
  )
}

function axisLabels(count: number, range: RangeId, width: number) {
  const every = width < 560 ? (range === 7 ? 2 : range === 30 ? 10 : 30) : range === 7 ? 1 : range === 30 ? 7 : 18
  const indexes: number[] = []
  for (let index = 0; index < count; index += every) indexes.push(index)
  const last = count - 1
  if (indexes.length === 0) return indexes
  if (indexes[indexes.length - 1] !== last) {
    if (last - indexes[indexes.length - 1] < every / 2) indexes[indexes.length - 1] = last
    else indexes.push(last)
  }
  return indexes
}

function linePath(coords: { x: number; y: number }[]) {
  if (coords.length === 0) return ''
  let path = `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`
  for (let index = 0; index < coords.length - 1; index++) {
    const from = coords[index]
    const to = coords[index + 1]
    const cx = (from.x + to.x) / 2
    path += ` C ${cx.toFixed(2)} ${from.y.toFixed(2)}, ${cx.toFixed(2)} ${to.y.toFixed(2)}, ${to.x.toFixed(2)} ${to.y.toFixed(2)}`
  }
  return path
}

function areaPath(coords: { x: number; y: number }[], bottom: number) {
  if (coords.length === 0) return ''
  const last = coords[coords.length - 1]
  const first = coords[0]
  return `${linePath(coords)} L ${last.x.toFixed(2)} ${bottom.toFixed(2)} L ${first.x.toFixed(2)} ${bottom.toFixed(2)} Z`
}

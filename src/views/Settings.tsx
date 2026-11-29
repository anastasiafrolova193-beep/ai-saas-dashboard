import { useState } from 'react'

const models = ['GPT-4.1', 'Claude Sonnet 4', 'Gemini 2.5 Pro', 'o3']

export function Settings() {
  const [workspace, setWorkspace] = useState('northwind-ai')
  const [email, setEmail] = useState('billing@northwind.ai')
  const [model, setModel] = useState(models[0])
  const [threshold, setThreshold] = useState(1520)
  const [spendAlerts, setSpendAlerts] = useState(true)
  const [digest, setDigest] = useState(false)
  const [limitAlerts, setLimitAlerts] = useState(true)

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <section className="rounded-xl border border-[var(--line)] bg-[var(--panel)] px-4 py-4">
        <h2 className="text-[13px] font-medium">Workspace</h2>
        <div className="mt-4 flex flex-col gap-3">
          <Field label="Workspace slug" value={workspace} onChange={setWorkspace} />
          <Field label="Billing email" value={email} onChange={setEmail} type="email" />
          <label className="block">
            <span className="mb-1.5 block text-[12px] text-[var(--muted)]">Default model</span>
            <select
              value={model}
              onChange={(event) => setModel(event.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--line)] bg-[var(--panel)] px-2.5 text-[13px]"
            >
              {models.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <p className="text-[12px] text-[var(--muted)]">
            New keys in {workspace || 'this workspace'} default to {model}. Invoices go to {email || 'the billing contact'}.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-[var(--line)] bg-[var(--panel)] px-4 py-4">
        <h2 className="text-[13px] font-medium">Alerts</h2>
        <div className="mt-4 flex flex-col gap-4">
          <Row
            title="Spend threshold"
            detail={spendAlerts ? `Email ${email || 'billing'} at ${formatThreshold(threshold)}.` : 'Threshold emails are off.'}
            on={spendAlerts}
            onToggle={setSpendAlerts}
          />
          <label className="block">
            <span className="mb-1.5 block text-[12px] text-[var(--muted)]">Alert when estimated spend reaches</span>
            <input
              type="number"
              min={100}
              step={10}
              value={threshold}
              onChange={(event) => setThreshold(Number(event.target.value))}
              className="h-9 w-full rounded-lg border border-[var(--line)] bg-[var(--panel)] px-2.5 text-[13px]"
            />
          </label>
          <Row
            title="Rate limit spikes"
            detail="Notify when a key is limited more than 50 times in an hour."
            on={limitAlerts}
            onToggle={setLimitAlerts}
          />
          <Row title="Weekly digest" detail="Monday summary of tokens, spend, and errors." on={digest} onToggle={setDigest} />
        </div>
      </section>
    </div>
  )
}

function formatThreshold(value: number) {
  if (!Number.isFinite(value)) return '$0'
  return value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12px] text-[var(--muted)]">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 w-full rounded-lg border border-[var(--line)] bg-[var(--panel)] px-2.5 text-[13px]"
      />
    </label>
  )
}

function Row({
  title,
  detail,
  on,
  onToggle,
}: {
  title: string
  detail: string
  on: boolean
  onToggle: (value: boolean) => void
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="text-[13px] font-medium">{title}</div>
        <p className="mt-0.5 text-[12px] text-[var(--muted)]">{detail}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={title}
        onClick={() => onToggle(!on)}
        className={`relative mt-0.5 h-5 w-8 shrink-0 rounded-full transition-colors ${on ? 'bg-[var(--accent)]' : 'bg-[var(--track)]'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 size-4 rounded-full bg-white transition-transform ${on ? 'translate-x-3' : 'translate-x-0'}`}
        />
      </button>
    </div>
  )
}

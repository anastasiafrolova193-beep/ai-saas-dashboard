import { Activity, CreditCard, LayoutDashboard, PanelLeft, Settings } from 'lucide-react'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import type { ViewId } from '../data'

const items: { id: ViewId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'usage', label: 'API Usage', icon: Activity },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'settings', label: 'Settings', icon: Settings },
]

function useDesktop() {
  const [desktop, setDesktop] = useState(() => window.matchMedia('(min-width: 1024px)').matches)

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)')
    const onChange = () => setDesktop(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return desktop
}

export function Sidebar({
  view,
  collapsed,
  mobileOpen,
  onNavigate,
  onToggleCollapse,
  onCloseMobile,
}: {
  view: ViewId
  collapsed: boolean
  mobileOpen: boolean
  onNavigate: (view: ViewId) => void
  onToggleCollapse: () => void
  onCloseMobile: () => void
}) {
  const desktop = useDesktop()
  const compact = desktop && collapsed

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-20 bg-black/45 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <motion.aside
        initial={false}
        animate={{
          width: compact ? 68 : 232,
          x: desktop || mobileOpen ? 0 : -248,
        }}
        transition={{ type: 'spring', stiffness: 420, damping: 40 }}
        className="fixed inset-y-0 left-0 z-30 flex shrink-0 flex-col overflow-hidden border-r border-[var(--line)] bg-[var(--sidebar)] lg:static"
      >
        <div
          className={`flex h-[52px] items-center border-b border-[var(--line)] ${compact ? 'justify-center' : 'gap-2.5 px-3'}`}
        >
          <Mark />
          <div className={compact ? 'sr-only' : 'min-w-0'}>
            <div className="truncate text-[13px] leading-4 font-medium">Lumen</div>
            <div className="truncate text-[11px] leading-4 text-[var(--muted)]">northwind-ai</div>
          </div>
        </div>

        <nav className="flex flex-col gap-0.5 px-2 py-3" aria-label="Primary">
          <div className={`px-2 pb-1.5 text-[11px] text-[var(--faint)] ${compact ? 'sr-only' : ''}`}>
            Workspace
          </div>
          {items.map((item) => {
            const active = view === item.id
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                title={compact ? item.label : undefined}
                aria-current={active ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
                className={`flex h-8 items-center rounded-lg text-[13px] transition-colors ${
                  compact ? 'justify-center' : 'gap-2.5 px-2'
                } ${
                  active
                    ? 'bg-[var(--hover)] font-medium text-[var(--ink)]'
                    : 'text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--ink)]'
                }`}
              >
                <Icon size={16} strokeWidth={1.75} />
                <span className={compact ? 'sr-only' : 'truncate'}>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="mt-auto border-t border-[var(--line)] p-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            className={`hidden h-8 items-center rounded-lg text-[13px] text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--ink)] lg:flex ${
              compact ? 'w-full justify-center' : 'w-full gap-2.5 px-2'
            }`}
          >
            <PanelLeft size={16} strokeWidth={1.75} />
            <span className={compact ? 'sr-only' : ''}>{compact ? 'Expand sidebar' : 'Collapse'}</span>
          </button>
        </div>
      </motion.aside>
    </>
  )
}

function Mark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className="shrink-0 text-[var(--ink)]">
      <rect width="18" height="18" rx="5" fill="currentColor" />
      <path
        d="M4.5 12.25 9 5.25l4.5 7"
        fill="none"
        stroke="var(--sidebar)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

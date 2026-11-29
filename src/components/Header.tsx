import { Menu, Moon, Search, Sun } from 'lucide-react'
import { useEffect, useRef } from 'react'

export function Header({
  query,
  onQuery,
  theme,
  onToggleTheme,
  onOpenNav,
  onOpenProfile,
  profileName,
}: {
  query: string
  onQuery: (value: string) => void
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  onOpenNav: () => void
  onOpenProfile: () => void
  profileName: string
}) {
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)
      if (event.key === '/' && !typing) {
        event.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <header className="flex h-[52px] shrink-0 items-center gap-2 border-b border-[var(--line)] px-3 lg:px-5">
      <button
        type="button"
        className="grid size-8 place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--ink)] lg:hidden"
        aria-label="Open navigation"
        onClick={onOpenNav}
      >
        <Menu size={16} strokeWidth={1.75} />
      </button>

      <label className="relative min-w-0 flex-1 max-w-[420px]">
        <span className="sr-only">Search requests, models, and invoices</span>
        <Search
          size={14}
          strokeWidth={1.75}
          className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[var(--faint)]"
        />
        <input
          ref={searchRef}
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search requests, models, invoices"
          className="h-8 w-full rounded-lg border border-[var(--line)] bg-[var(--panel)] pr-8 pl-8 text-[13px] text-[var(--ink)] outline-none placeholder:text-[var(--faint)]"
        />
        <kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border border-[var(--line)] px-1.5 text-[10px] text-[var(--faint)] sm:inline">
          /
        </kbd>
      </label>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          className="grid size-8 place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
        >
          {theme === 'dark' ? <Sun size={16} strokeWidth={1.75} /> : <Moon size={16} strokeWidth={1.75} />}
        </button>
        <div className="flex items-center gap-2.5 pl-1">
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Open profile settings"
            title="Profile settings"
            className="grid size-7 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--hover)] text-[11px] font-medium hover:border-[var(--accent)] focus-visible:outline-offset-2"
          >
            {getInitials(profileName)}
          </button>
          <span className="hidden text-left sm:block">
            <span className="block text-[13px] leading-4 font-medium">{profileName}</span>
            <span className="block text-[11px] leading-4 text-[var(--muted)]">Scale plan</span>
          </span>
        </div>
      </div>
    </header>
  )
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'U'
}

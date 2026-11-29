import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Header } from './components/Header'
import { ProfilePanel } from './components/ProfilePanel'
import { Sidebar } from './components/Sidebar'
import type { ViewId } from './data'
import { ApiUsage } from './views/ApiUsage'
import { Billing } from './views/Billing'
import { Overview } from './views/Overview'
import { Settings } from './views/Settings'

const pages: Record<ViewId, { title: string; text: string }> = {
  overview: {
    title: 'Overview',
    text: 'Token usage, estimated spend, and recent requests for northwind-ai.',
  },
  usage: {
    title: 'API Usage',
    text: 'Volume, latency, and model mix across production keys.',
  },
  billing: {
    title: 'Billing',
    text: 'Included usage for the Scale plan, and invoice history.',
  },
  settings: {
    title: 'Settings',
    text: 'Workspace defaults and spend alerts.',
  },
}

export default function App() {
  const [view, setView] = useState<ViewId>('overview')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const [profile, setProfile] = useState({ name: 'Maya Chen', email: 'maya.chen@northwind.ai' })
  const [profileDeleted, setProfileDeleted] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  )

  useEffect(() => {
    document.title = `${pages[view].title} · Lumen`
  }, [view])

  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.classList.toggle('dark', next === 'dark')
    localStorage.setItem('lumen-theme', next)
  }

  const page = pages[view]

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-dvh overflow-hidden bg-[var(--canvas)] text-[var(--ink)]">
        <Sidebar
          view={view}
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onNavigate={(next) => {
            setView(next)
            setMobileOpen(false)
          }}
          onToggleCollapse={() => setCollapsed((value) => !value)}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            query={query}
            onQuery={setQuery}
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenNav={() => setMobileOpen(true)}
            onOpenProfile={() => setProfileOpen(true)}
            profileName={profile.name}
          />
          <main className="min-h-0 flex-1 overflow-auto">
            <div className="mx-auto flex w-full max-w-[1120px] flex-col px-4 py-6 sm:px-6 lg:px-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={view}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                >
                  <header className="mb-5">
                    <h1 className="text-[20px] font-medium tracking-[-0.02em]">{page.title}</h1>
                    <p className="mt-1 text-[13px] text-[var(--muted)]">{page.text}</p>
                  </header>
                  {view === 'overview' && <Overview query={query} />}
                  {view === 'usage' && <ApiUsage query={query} />}
                  {view === 'billing' && <Billing query={query} />}
                  {view === 'settings' && <Settings />}
                </motion.div>
              </AnimatePresence>
            </div>
          </main>
        </div>
        <ProfilePanel
          open={profileOpen}
          profile={profile}
          deleted={profileDeleted}
          onClose={() => setProfileOpen(false)}
          onSave={setProfile}
          onDelete={() => setProfileDeleted(true)}
          onRestore={() => setProfileDeleted(false)}
        />
      </div>
    </MotionConfig>
  )
}

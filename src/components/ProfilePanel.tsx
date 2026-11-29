import { AnimatePresence, motion } from 'framer-motion'
import { Check, RotateCcw, Trash2, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'

type Profile = { name: string; email: string }

export function ProfilePanel({
  open,
  profile,
  deleted,
  onClose,
  onSave,
  onDelete,
  onRestore,
}: {
  open: boolean
  profile: Profile
  deleted: boolean
  onClose: () => void
  onSave: (profile: Profile) => void
  onDelete: () => void
  onRestore: () => void
}) {
  const [name, setName] = useState(profile.name)
  const [email, setEmail] = useState(profile.email)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (open) {
      setName(profile.name)
      setEmail(profile.email)
      setConfirmDelete(false)
      setSaved(false)
    }
  }, [open, profile])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanName = name.trim()
    const cleanEmail = email.trim()
    if (!cleanName || !cleanEmail) return
    onSave({ name: cleanName, email: cleanEmail })
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2200)
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            aria-label="Close profile settings"
            className="fixed inset-0 z-40 cursor-default bg-black/35 backdrop-blur-[1px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-title"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[400px] flex-col border-l border-[var(--line)] bg-[var(--panel)] shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
          >
            <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-[var(--line)] px-5">
              <div>
                <h2 id="profile-title" className="text-[14px] font-medium">Profile settings</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close profile settings"
                className="grid size-8 place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--ink)]"
              >
                <X size={16} />
              </button>
            </header>

            {deleted ? (
              <div className="flex flex-1 flex-col items-center justify-center px-7 text-center">
                <span className="grid size-12 place-items-center rounded-full bg-[var(--hover)] text-[var(--muted)]">
                  <Trash2 size={20} />
                </span>
                <h3 className="mt-4 text-[15px] font-medium">Profile removed</h3>
                <p className="mt-1.5 max-w-[270px] text-[13px] leading-5 text-[var(--muted)]">
                  This demo keeps profile removal reversible. Restore your profile whenever you’re ready.
                </p>
                <button
                  type="button"
                  onClick={onRestore}
                  className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--accent)] px-3 text-[13px] font-medium text-white hover:opacity-90"
                >
                  <RotateCcw size={14} /> Restore profile
                </button>
              </div>
            ) : (
              <div className="flex-1 overflow-auto px-5 py-5">
                <div className="mb-6 flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--canvas)] p-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--hover)] text-[13px] font-medium">
                    {initials(profile.name)}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium">{profile.name}</div>
                    <div className="truncate text-[12px] text-[var(--muted)]">{profile.email}</div>
                  </div>
                </div>

                <form onSubmit={saveProfile} className="space-y-4">
                  <div>
                    <h3 className="text-[13px] font-medium">Basic information</h3>
                    <p className="mt-1 text-[12px] text-[var(--muted)]">Update the name and email on your profile.</p>
                  </div>
                  <label className="block">
                    <span className="mb-1.5 block text-[12px] text-[var(--muted)]">Full name</span>
                    <input
                      autoFocus
                      required
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      className="h-9 w-full rounded-lg border border-[var(--line)] bg-[var(--panel)] px-2.5 text-[13px] outline-none focus-visible:border-[var(--accent)]"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[12px] text-[var(--muted)]">Email address</span>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="h-9 w-full rounded-lg border border-[var(--line)] bg-[var(--panel)] px-2.5 text-[13px] outline-none focus-visible:border-[var(--accent)]"
                    />
                  </label>
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--accent)] px-3 text-[13px] font-medium text-white hover:opacity-90"
                  >
                    {saved ? <Check size={14} /> : null}
                    {saved ? 'Saved' : 'Save changes'}
                  </button>
                </form>

                <section className="mt-8 border-t border-[var(--line)] pt-5">
                  <h3 className="text-[13px] font-medium">Delete profile</h3>
                  <p className="mt-1 text-[12px] leading-5 text-[var(--muted)]">
                    Remove this profile from the workspace. You can restore it immediately if you change your mind.
                  </p>
                  {confirmDelete ? (
                    <div className="mt-3 rounded-lg border border-[var(--bad)]/30 bg-[var(--bad)]/5 p-3">
                      <p className="text-[12px] font-medium">Remove your profile now?</p>
                      <p className="mt-1 text-[11px] leading-4 text-[var(--muted)]">This demo won’t erase account data, and you can restore the profile right away.</p>
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={() => setConfirmDelete(false)} className="h-8 rounded-lg border border-[var(--line)] px-2.5 text-[12px] hover:bg-[var(--hover)]">Keep profile</button>
                        <button type="button" onClick={onDelete} className="h-8 rounded-lg bg-[var(--bad)] px-2.5 text-[12px] font-medium text-white hover:opacity-90">Remove profile</button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="mt-3 inline-flex h-8 items-center gap-2 rounded-lg border border-[var(--bad)]/35 px-2.5 text-[12px] text-[var(--bad)] hover:bg-[var(--bad)]/5"
                    >
                      <Trash2 size={13} /> Delete profile
                    </button>
                  )}
                </section>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('') || 'U'
}

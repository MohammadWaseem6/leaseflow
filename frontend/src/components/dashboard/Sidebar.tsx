import { useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { SidebarSimpleIcon, SignOutIcon } from '@phosphor-icons/react'
import { ALL, GROUPS, type View } from './config'
import type { User } from '@/types'

function Sidebar ({
  view,
  onChange,
  badges,
  collapsed,
  onToggle,
  onLogout,
  mobileOpen,
  onCloseMobile,
  user
}: {
  view: View
  onChange: (v: View) => void
  badges: Partial<Record<View, number>>
  collapsed: boolean
  onToggle: () => void
  onLogout: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
  user: User | null
}) {
  // ignore `collapsed` on mobile — drawer always shows full labels
  const isCollapsed = mobileOpen ? false : collapsed

  // Hide the green pill when on the Profile page
  const showPill = GROUPS.some(g => g.items.some(i => i.key === view))

  const boxRef = useRef<HTMLDivElement>(null)
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})
  const prev = useRef(0)
  const [edges, setEdges] = useState({ top: 0, bottom: 0 })
  const [down, setDown] = useState(true)

  useLayoutEffect(() => {
    const box = boxRef.current,
      el = refs.current[view]
    if (!box || !el) return
    const idx = ALL.findIndex(n => n.key === view)
    setDown(idx >= prev.current)
    prev.current = idx
    setEdges({
      top: el.offsetTop,
      bottom: box.offsetHeight - (el.offsetTop + el.offsetHeight)
    })
  }, [view, isCollapsed])

  const fast = { duration: 0.22, ease: [0.65, 0, 0.35, 1] as const }
  const slow = { duration: 0.4, ease: [0.65, 0, 0.35, 1] as const }

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className='fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden'
        />
      )}

      <motion.aside
        initial={false}
        animate={{ width: mobileOpen ? 240 : collapsed ? 72 : 240 }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
        className={`fixed inset-y-0 left-0 z-50 flex h-screen flex-col overflow-hidden border-r border-white/10 bg-[#07141a] transition-transform lg:sticky lg:top-0 lg:z-auto lg:translate-x-0 lg:bg-black/30 lg:backdrop-blur-xl ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className='flex h-16 items-center gap-3 px-4'>
          {!isCollapsed && (
            <span className='flex-1 whitespace-nowrap text-[15px] font-bold tracking-tight'>
              LeaseFlow
            </span>
          )}
          {!isCollapsed && (
            <button
              onClick={onToggle}
              aria-label='Collapse sidebar'
              className='text-white/40 hover:text-white'
            >
              <SidebarSimpleIcon size={18} />
            </button>
          )}
        </div>
        {isCollapsed && (
          <button
            onClick={onToggle}
            aria-label='Expand sidebar'
            className='mx-auto mb-2 text-white/40 hover:text-white'
          >
            <SidebarSimpleIcon size={18} />
          </button>
        )}

        <div ref={boxRef} className='relative flex-1 overflow-y-auto px-3 pb-3'>
          {showPill && (
            <motion.div
              initial={false}
              animate={{ top: edges.top, bottom: edges.bottom }}
              transition={{
                top: down ? slow : fast,
                bottom: down ? fast : slow
              }}
              className='absolute inset-x-3 rounded-xl border border-[#c6f432]/40 bg-[#c6f432]/15 shadow-[0_0_28px_-4px_rgba(198,244,50,0.5)]'
            />
          )}
          {GROUPS.map(g => (
            <div key={g.title}>
              <div className='flex h-8 items-end px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-white/30'>
                {isCollapsed ? (
                  <i className='h-px w-full bg-white/10' />
                ) : (
                  g.title
                )}
              </div>
              {g.items.map(({ key, label, icon: Ico }) => {
                const on = view === key,
                  n = badges[key]
                return (
                  <button
                    key={key}
                    title={label}
                    onClick={() => {
                      onChange(key)
                      onCloseMobile()
                    }}
                    ref={el => {
                      refs.current[key] = el
                    }}
                    className={`relative z-10 flex h-10 w-full items-center gap-3 rounded-xl px-3 transition-colors ${
                      on ? 'text-[#c6f432]' : 'text-white/50 hover:text-white'
                    }`}
                  >
                    <Ico
                      size={20}
                      weight={on ? 'fill' : 'regular'}
                      className='shrink-0'
                    />
                    {!isCollapsed && (
                      <span className='flex-1 whitespace-nowrap text-left text-[13px] font-medium'>
                        {label}
                      </span>
                    )}
                    {!!n &&
                      (isCollapsed ? (
                        <span className='absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500' />
                      ) : (
                        <span className='grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white'>
                          {n}
                        </span>
                      ))}
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        {/* PROFILE SECTION */}
        <div className='border-t border-white/10 p-3'>
          <div className='flex items-center gap-2 rounded-xl bg-white/5 p-2'>
            {/* Clickable Profile Area */}
            <button
              onClick={() => {
                onChange('profile')
                onCloseMobile()
              }}
              className='flex flex-1 items-center gap-3 overflow-hidden text-left transition hover:opacity-80'
            >
              <span className='grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-[#c6f432]/20 text-[11px] font-bold text-[#c6f432]'>
                {user?.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt='Avatar'
                    className='h-full w-full object-cover'
                  />
                ) : user?.name ? (
                  user.name.substring(0, 2).toUpperCase()
                ) : (
                  '??'
                )}
              </span>

              {!isCollapsed && (
                <div className='flex-1 overflow-hidden'>
                  <p className='truncate text-[12px] font-medium'>
                    {user?.name || 'Loading...'}
                  </p>
                  <p className='truncate text-[10px] text-white/40'>
                    {user?.email || ''}
                  </p>
                </div>
              )}
            </button>

            {/* Logout Button */}
            <button
              onClick={() => {
                onLogout()
                onCloseMobile()
              }}
              title='Logout'
              aria-label='Logout'
              className='grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white/50 transition hover:bg-rose-500/15 hover:text-rose-300'
            >
              <SignOutIcon size={17} />
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  )
}

export default Sidebar

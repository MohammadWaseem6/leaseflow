import { useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { Link } from 'react-router-dom'
import {
  ArrowRightIcon,
  BuildingsIcon,
  CalendarDotsIcon,
  ChartLineUpIcon,
  HandCoinsIcon,
  PlusIcon,
  UsersThreeIcon,
  WhatsappLogoIcon
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'

import home1 from '@/assets/images/hero-1.jpg'
import home2 from '@/assets/images/hero-5.jpg'
import home3 from '@/assets/images/hero-3.jpg'
import home4 from '@/assets/images/hero-4.jpg'

const A = '#c6f432'

const FEATURES: { title: string; desc: string; icon: Icon; wide?: boolean }[] =
  [
    {
      title: 'Properties',
      desc: 'Add and manage every unit in one dashboard, with rent, type and photos.',
      icon: BuildingsIcon,
      wide: true
    },
    {
      title: 'Tenants',
      desc: 'Track lease dates, contacts and rent status.',
      icon: UsersThreeIcon
    },
    {
      title: 'Rent tracking',
      desc: 'See who paid this month at a glance.',
      icon: HandCoinsIcon
    },
    {
      title: 'Lease expiry',
      desc: 'A timeline and calendar show which leases end next, so renewals never slip.',
      icon: CalendarDotsIcon
    },
    {
      title: 'WhatsApp reminders',
      desc: 'Send a ready-made rent reminder to late tenants in one tap.',
      icon: WhatsappLogoIcon,
      wide: true
    },
    {
      title: 'Reports',
      desc: 'Charts for rent roll, occupancy and collection rate.',
      icon: ChartLineUpIcon
    }
  ]

const STEPS = [
  {
    n: '01',
    title: 'Add your properties',
    desc: 'Name, address, type and monthly rent. It takes a minute per unit.'
  },
  {
    n: '02',
    title: 'Add your tenants',
    desc: 'Contact details and lease dates, with quick 6-month, 1-year and 2-year picks.'
  },
  {
    n: '03',
    title: 'Track and collect',
    desc: 'Watch rent status, expiring leases and send reminders from one place.'
  }
]

const FAQ = [
  {
    q: 'Is it really free to try?',
    a: 'Yes. Free to try, and no credit card is required to create your account.'
  },
  {
    q: 'Who is LeaseFlow built for?',
    a: 'Small landlords who manage a handful of properties and are tired of spreadsheets.'
  },
  {
    q: 'Can I remind tenants about rent?',
    a: 'Yes. You can open a pre-written WhatsApp message for any tenant whose rent is still pending.'
  },
  {
    q: 'Does it track when leases end?',
    a: 'Yes. Every tenant has lease start and end dates, shown on a timeline and a calendar.'
  }
]

const btnPrimary =
  'inline-flex h-12 items-center gap-2 rounded-full bg-[#c6f432] px-7 text-sm font-bold text-black transition hover:brightness-110'
const btnGhost =
  'inline-flex h-12 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-7 text-sm font-semibold text-white transition hover:bg-white/10'

const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' }
}

/* glow card that follows the cursor */
function GlowCard ({
  children,
  className = ''
}: {
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={ref}
      className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] ${className}`}
      onMouseMove={e => {
        const r = ref.current!.getBoundingClientRect()
        ref.current!.style.setProperty('--x', `${e.clientX - r.left}px`)
        ref.current!.style.setProperty('--y', `${e.clientY - r.top}px`)
      }}
    >
      <div
        className='pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100'
        style={{
          background:
            'radial-gradient(320px circle at var(--x) var(--y), rgba(198,244,50,0.14), transparent 60%)'
        }}
      />
      <div className='relative h-full p-7'>{children}</div>
    </div>
  )
}

/* one hero photo */
function Photo ({
  src,
  ratio,
  delay
}: {
  src: string
  ratio: string
  delay: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`group overflow-hidden rounded-3xl border border-white/10 bg-white/5 ${ratio}`}
    >
      <img
        src={src}
        alt='Property'
        className='h-full w-full object-cover transition-transform duration-700 group-hover:scale-105'
      />
    </motion.div>
  )
}

const LandingPage = () => {
  const token = localStorage.getItem('token')
  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start']
  })
  const glowY = useTransform(scrollYProgress, [0, 1], [0, 140])
  const [open, setOpen] = useState<number | null>(0)

  return (
    <div className='min-h-screen overflow-x-hidden bg-[#04100e] text-white antialiased'>
      {/* navbar */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className='fixed inset-x-0 top-4 z-50 mx-auto flex w-[min(64rem,92vw)] items-center justify-between rounded-full border border-white/10 bg-black/40 px-4 py-2.5 backdrop-blur-xl'
      >
        <Link
          to='/'
          className='flex items-center gap-2 font-bold tracking-tight uppercase'
        >
          <span
            className='grid h-8 w-8 place-items-center rounded-lg text-sm font-black text-black'
            style={{ background: A }}
          >
            LF
          </span>{' '}
          
        </Link>
        <div className='hidden gap-7 text-[13px] text-white/60 md:flex'>
          {[
            ['Features', '#features'],
            ['How it works', '#how'],
            ['FAQ', '#faq']
          ].map(([l, h]) => (
            <a key={l} href={h} className='transition hover:text-white'>
              {l}
            </a>
          ))}
        </div>
        <div className='flex items-center gap-2'>
          {token ? (
            <Link
              to='/dashboard'
              className='rounded-full bg-[#c6f432] px-4 py-2 text-[13px] font-bold text-black hover:brightness-110'
            >
              Open dashboard
            </Link>
          ) : (
            <>
              <Link
                to='/login'
                className='px-3 text-[13px] text-white/70 hover:text-white'
              >
                Sign in
              </Link>
              <Link
                to='/register'
                className='rounded-full bg-[#c6f432] px-4 py-2 text-[13px] font-bold text-black hover:brightness-110'
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </motion.nav>

      {/* hero */}
      <section ref={heroRef} className='relative px-6 pb-20 pt-32 lg:pt-36'>
        <motion.div
          style={{ y: glowY }}
          className='pointer-events-none absolute left-1/2 top-0 h-[34rem] w-[60rem] -translate-x-1/2 rounded-full bg-[#c6f432]/15 blur-[120px]'
        />
        <div className='pointer-events-none absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(60%_50%_at_50%_30%,black,transparent)]' />

        <div className='relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2'>
          {/* copy */}
          <div className='text-center lg:text-left'>
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className='inline-flex items-center gap-2 rounded-full border border-[#c6f432]/30 bg-[#c6f432]/10 px-4 py-1.5 text-[12px] font-medium text-[#c6f432]'
            >
              <motion.i
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ repeat: Infinity, duration: 1.6 }}
                className='h-1.5 w-1.5 rounded-full bg-[#c6f432]'
              />
              Built for small landlords
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05 }}
              className='mt-6 text-5xl font-bold leading-[1.05] tracking-tight md:text-6xl xl:text-7xl'
            >
              Property management,{' '}
              <span className='bg-gradient-to-r from-[#c6f432] to-[#5eead4] bg-clip-text text-transparent'>
                simplified
              </span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className='mx-auto mt-6 max-w-xl text-lg text-white/55 lg:mx-0 xl:text-xl'
            >
              Track properties, tenants, and rent payments in one place. Built
              for small landlords who are tired of spreadsheets.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className='mt-10 flex flex-wrap justify-center gap-3 lg:justify-start'
            >
              <Link to='/register' className={btnPrimary}>
                Get started free <ArrowRightIcon size={16} weight='bold' />
              </Link>
              <Link to='/login' className={btnGhost}>
                Sign in
              </Link>
            </motion.div>
            <p className='mt-4 text-[12px] text-white/35'>
              Free to try. No credit card required.
            </p>
          </div>

          {/* photos: clean staggered grid */}
          <div className='relative mx-auto w-full max-w-md lg:max-w-none'>
            <div className='pointer-events-none absolute -inset-6 rounded-[3rem] bg-[#c6f432]/10 blur-3xl' />
            <div className='relative grid grid-cols-2 gap-4'>
              <div className='space-y-4'>
                <Photo src={home1} ratio='aspect-[4/5]' delay={0.15} />
                <Photo src={home2} ratio='aspect-[4/3]' delay={0.3} />
              </div>
              <div className='mt-10 space-y-4'>
                <Photo src={home3} ratio='aspect-[4/3]' delay={0.45} />
                <Photo src={home4} ratio='aspect-[4/5]' delay={0.6} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* features: bento */}
      <section id='features' className='mx-auto max-w-6xl px-6 py-24'>
        <motion.div
          {...reveal}
          transition={{ duration: 0.5 }}
          className='mb-14 text-center'
        >
          <p className='mb-3 text-[12px] font-semibold uppercase tracking-widest text-[#c6f432]'>
            Features
          </p>
          <h2 className='text-3xl font-bold tracking-tight md:text-5xl'>
            Everything you need
          </h2>
        </motion.div>
        <div className='grid gap-4 md:grid-cols-3'>
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              {...reveal}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className={f.wide ? 'md:col-span-2' : ''}
            >
              <GlowCard className='h-full'>
                <span className='mb-5 grid h-11 w-11 place-items-center rounded-xl bg-[#c6f432]/15 text-[#c6f432]'>
                  <f.icon size={22} weight='duotone' />
                </span>
                <h3 className='mb-2 text-xl font-semibold'>{f.title}</h3>
                <p className='max-w-md text-white/55'>{f.desc}</p>
              </GlowCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* how it works */}
      <section id='how' className='mx-auto max-w-5xl px-6 py-24'>
        <motion.h2
          {...reveal}
          transition={{ duration: 0.5 }}
          className='mb-14 text-center text-3xl font-bold tracking-tight md:text-5xl'
        >
          Up and running in minutes
        </motion.h2>
        <div className='grid gap-6 md:grid-cols-3'>
          {STEPS.map((s, i) => (
            <motion.div
              key={s.n}
              {...reveal}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              className='relative'
            >
              <p className='bg-gradient-to-b from-[#c6f432] to-transparent bg-clip-text text-6xl font-black text-transparent'>
                {s.n}
              </p>
              <h3 className='mt-2 text-lg font-semibold'>{s.title}</h3>
              <p className='mt-2 text-sm text-white/50'>{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* faq */}
      <section id='faq' className='mx-auto max-w-3xl px-6 py-24'>
        <motion.h2
          {...reveal}
          transition={{ duration: 0.5 }}
          className='mb-10 text-center text-3xl font-bold tracking-tight md:text-4xl'
        >
          Questions, answered
        </motion.h2>
        <div className='space-y-3'>
          {FAQ.map((f, i) => {
            const on = open === i
            return (
              <motion.div
                key={f.q}
                {...reveal}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className='overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]'
              >
                <button
                  onClick={() => setOpen(on ? null : i)}
                  className='flex w-full items-center justify-between gap-4 p-5 text-left font-medium'
                >
                  {f.q}
                  <motion.span
                    animate={{ rotate: on ? 45 : 0 }}
                    className='text-[#c6f432]'
                  >
                    <PlusIcon size={18} weight='bold' />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <p className='px-5 pb-5 text-sm text-white/55'>{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* CTA */}
      <section className='px-6 pb-24'>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className='relative mx-auto max-w-4xl overflow-hidden rounded-[2rem] border border-[#c6f432]/25 bg-gradient-to-br from-[#c6f432]/20 via-[#0a1a18] to-[#0a1a18] px-6 py-16 text-center'
        >
          <img
            src={home2}
            alt=''
            className='pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20'
          />
          <div className='pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#c6f432]/20 blur-3xl' />
          <h2 className='relative text-3xl font-bold tracking-tight md:text-5xl'>
            Ready to get started?
          </h2>
          <p className='relative mx-auto mt-4 max-w-md text-white/55'>
            Free to try. No credit card required.
          </p>
          <Link to='/register' className={`${btnPrimary} relative mt-8`}>
            Create your account <ArrowRightIcon size={16} weight='bold' />
          </Link>
        </motion.div>
      </section>

      <footer className='border-t border-white/10 px-6 py-8 text-center text-[12px] text-white/35'>
        © {new Date().getFullYear()} LeaseFlow. Property management, simplified.
      </footer>
    </div>
  )
}

export default LandingPage

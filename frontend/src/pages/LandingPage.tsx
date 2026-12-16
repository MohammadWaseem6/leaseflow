import { useEffect, useRef, useState } from 'react'
import {
  motion,
  MotionConfig,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform
} from 'motion/react'
import type { MotionValue } from 'motion/react'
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

import home1 from '@/assets/images/hero-1.jpg'
import home2 from '@/assets/images/hero-5.jpg'
import home3 from '@/assets/images/hero-3.jpg'
import home4 from '@/assets/images/hero-4.jpg'

const FEATURES = [
  {
    title: 'Properties',
    desc: 'Add and manage every unit in one dashboard, with rent, type and photos.',
    icon: BuildingsIcon,
    tone: 'bg-[var(--accent)] text-[var(--panel)]'
  },
  {
    title: 'Tenants',
    desc: 'Track lease dates, contacts and rent status.',
    icon: UsersThreeIcon,
    tone: 'bg-[var(--panel)] text-white'
  },
  {
    title: 'Rent tracking',
    desc: 'See who paid this month at a glance.',
    icon: HandCoinsIcon,
    tone: 'bg-[#ffb4a2] text-[#3b130b]'
  },
  {
    title: 'Lease expiry',
    desc: 'A timeline and calendar show which leases end next, so renewals never slip.',
    icon: CalendarDotsIcon,
    tone: 'bg-[#bcd7ff] text-[#0b1f45]'
  },
  {
    title: 'WhatsApp reminders',
    desc: 'Send a ready-made rent reminder to late tenants in one tap.',
    icon: WhatsappLogoIcon,
    tone: 'bg-[var(--panel)] text-[var(--accent)]'
  },
  {
    title: 'Reports',
    desc: 'Charts for rent roll, occupancy and collection rate.',
    icon: ChartLineUpIcon,
    tone: 'bg-white text-[var(--panel)]'
  }
]

const STEPS = [
  {
    title: 'Add your properties',
    desc: 'Name, address, type and monthly rent. It takes a minute per unit.',
    img: home2
  },
  {
    title: 'Add your tenants',
    desc: 'Contact details and lease dates, with quick 6-month, 1-year and 2-year picks.',
    img: home3
  },
  {
    title: 'Track and collect',
    desc: 'Watch rent status, expiring leases and send reminders from one place.',
    img: home4
  }
]

const FAQ = [
  [
    'Is it really free to try?',
    'Yes. Free to try, and no credit card is required to create your account.'
  ],
  [
    'Who is LeaseFlow built for?',
    'Small landlords who manage a handful of properties and are tired of spreadsheets.'
  ],
  [
    'Can I remind tenants about rent?',
    'Yes. You can open a pre-written WhatsApp message for any tenant whose rent is still pending.'
  ],
  [
    'What do the reports show?',
    'Charts for rent roll, occupancy and collection rate.'
  ],
  [
    'How do I set lease dates?',
    'Add them with each tenant, using quick 6-month, 1-year and 2-year picks.'
  ],
  [
    'Does it track when leases end?',
    'Yes. Every tenant has lease start and end dates, shown on a timeline and a calendar.'
  ]
]

const btn =
  'inline-flex h-13 items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold transition hover:-translate-y-0.5'

function Word ({
  word,
  i,
  total,
  progress
}: {
  word: string
  i: number
  total: number
  progress: MotionValue<number>
}) {
  const opacity = useTransform(
    progress,
    [i / total, (i + 1) / total],
    [0.12, 1]
  )
  return <motion.span style={{ opacity }}>{word} </motion.span>
}

/* two giant rows that slide in opposite directions */
function Marquee () {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start']
  })
  const left = useTransform(scrollYProgress, [0, 1], ['0%', '-30%'])
  const right = useTransform(scrollYProgress, [0, 1], ['-30%', '0%'])
  const row =
    'flex w-max whitespace-nowrap py-3 text-6xl font-black tracking-tighter md:text-8xl'
  return (
    <div ref={ref} aria-hidden className='overflow-hidden py-10'>
      <div className='-rotate-2 scale-105 bg-[var(--panel)] text-[var(--accent)]'>
        <motion.div style={{ x: left }} className={row}>
          {'Properties ✦ Tenants ✦ Rent ✦ Leases ✦ '.repeat(3)}
        </motion.div>
      </div>
      <div className='rotate-1 scale-105 bg-[var(--accent)] text-[var(--panel)]'>
        <motion.div style={{ x: right }} className={row}>
          {'Paid on time ✦ Renewed ✦ Reminded ✦ '.repeat(3)}
        </motion.div>
      </div>
    </div>
  )
}

/* step card that shrinks as the next one covers it */
function StepCard ({ step: s, i }: { step: typeof STEPS[number]; i: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.25', 'start -0.4']
  })
  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    [1, i === STEPS.length - 1 ? 1 : 0.86]
  )
  return (
    <>
      <div ref={ref} />
      <div
        className={`sticky ${i === STEPS.length - 1 ? '' : 'mb-[20vh]'}`}
        style={{ top: `${6 + i * 1.5}rem` }}
      >
        <motion.div
          style={{ scale }}
          className='grid origin-top overflow-hidden rounded-[2.5rem] bg-[var(--panel)] text-white shadow-[0_-12px_40px_rgba(0,0,0,0.18)] md:h-[26rem] md:grid-cols-2'
        >
          <div className='flex flex-col justify-center p-8 md:p-12'>
            <p className='text-6xl font-black text-[var(--accent)]'>{i + 1}</p>
            <h3 className='mt-4 text-3xl font-bold'>{s.title}</h3>
            <p className='mt-3 text-white/65'>{s.desc}</p>
          </div>
          <img
            src={s.img}
            alt=''
            className='h-56 w-full object-cover md:h-full'
          />
        </motion.div>
      </div>
    </>
  )
}

/* sentence that lights up word by word */
function Statement () {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'end 0.45']
  })
  const words =
    'No more spreadsheets, lost receipts or forgotten renewals. Every unit, tenant and rent payment lives in one calm place.'.split(
      ' '
    )
  return (
    <p
      ref={ref}
      className='mx-auto max-w-5xl px-6 py-36 text-3xl font-semibold leading-snug tracking-tight md:text-6xl md:leading-tight'
    >
      {words.map((w, i) => (
        <Word
          key={i}
          word={w}
          i={i}
          total={words.length}
          progress={scrollYProgress}
        />
      ))}
    </p>
  )
}

/* photo window that opens to full bleed */
function Hero () {
  const ref = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end']
  })
  const clipPath = useTransform(
    scrollYProgress,
    [0, 0.7],
    ['inset(58% 12% 4% 12% round 40px)', 'inset(0% 0% 0% 0% round 0px)']
  )
  const scale = useTransform(scrollYProgress, [0, 0.7], [1.25, 1])
  const textY = useTransform(scrollYProgress, [0, 0.5], [0, -160])
  const textOpacity = useTransform(scrollYProgress, [0, 0.35], [1, 0])
  const textEvents = useTransform(scrollYProgress, v =>
    v > 0.3 ? 'none' : 'auto'
  )

  return (
    <section ref={ref} className={still ? '' : 'h-[240vh]'}>
      <div
        className={
          still
            ? 'relative min-h-screen'
            : 'sticky top-0 h-screen overflow-hidden'
        }
      >
        <motion.div
          style={
            still
              ? undefined
              : { y: textY, opacity: textOpacity, pointerEvents: textEvents }
          }
          className='relative z-10 px-6 pt-28 text-center'
        >
          <h1 className='mx-auto max-w-5xl text-5xl font-black leading-[0.95] tracking-tighter md:text-7xl lg:text-8xl'>
            {'Property management, simplified'.split(' ').map((w, i) => (
              <span
                key={w}
                className='mr-[0.22em] inline-block overflow-hidden pb-2 align-bottom'
              >
                <motion.span
                  className='inline-block'
                  initial={{ y: '110%', rotate: 8 }}
                  animate={{ y: 0, rotate: 0 }}
                  transition={{
                    duration: 0.8,
                    delay: i * 0.12,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>
          <p className='mx-auto mt-5 max-w-md text-[var(--ink)]/65'>
            Track properties, tenants, and rent payments in one place.
          </p>
          <Link
            to='/register'
            className={`${btn} mt-6 bg-[var(--ink)] text-[var(--bg)]`}
          >
            Get started free <ArrowRightIcon size={16} weight='bold' />
          </Link>
        </motion.div>

        <motion.div
          style={still ? undefined : { clipPath }}
          className={still ? 'mt-10 h-[60vh]' : 'absolute inset-0'}
        >
          <motion.img
            src={home1}
            alt='A rental property'
            style={still ? undefined : { scale }}
            className='h-full w-full object-cover'
          />
          <div className='absolute inset-0 bg-gradient-to-t from-black/60 to-transparent' />
        </motion.div>
      </div>
    </section>
  )
}

/* vertical scroll drives a horizontal rail */
function Features () {
  const section = useRef<HTMLElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const [dist, setDist] = useState(0)
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ['start start', 'end end']
  })
  const x = useTransform(scrollYProgress, v => -v * dist)

  useEffect(() => {
    const measure = () =>
      setDist(Math.max(0, rail.current!.scrollWidth - window.innerWidth))
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  return (
    <section
      id='features'
      ref={section}
      style={{ height: `calc(100vh + ${dist}px)` }}
    >
      <div className='sticky top-0 flex h-screen flex-col justify-center overflow-hidden'>
        <h2 className='px-6 text-4xl font-black tracking-tighter md:px-16 md:text-6xl'>
          Everything you need
        </h2>
        <motion.div
          ref={rail}
          style={{ x }}
          className='mt-10 flex w-max gap-5 px-6 md:px-16'
        >
          {FEATURES.map(f => (
            <article
              key={f.title}
              className={`group flex h-[26rem] w-[78vw] max-w-sm flex-col justify-between rounded-[2.5rem] p-8 ${f.tone}`}
            >
              <f.icon
                size={88}
                weight='duotone'
                className='transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110'
              />
              <div>
                <h3 className='text-3xl font-bold tracking-tight'>{f.title}</h3>
                <p className='mt-3 opacity-75'>{f.desc}</p>
              </div>
            </article>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

const THEMES = [
  {
    name: 'Mint',
    bg: '#eef3ec',
    ink: '#0d2a20',
    panel: '#0d2a20',
    accent: '#c6f432'
  },
  {
    name: 'Midnight',
    bg: '#0b1020',
    ink: '#eef1ff',
    panel: '#1a2342',
    accent: '#8ee3ff'
  },
  {
    name: 'Sunset',
    bg: '#fff1e8',
    ink: '#3a1430',
    panel: '#3a1430',
    accent: '#ffb347'
  },
  {
    name: 'Ocean',
    bg: '#062b33',
    ink: '#e6fbf7',
    panel: '#0c4450',
    accent: '#5eead4'
  }
]

const LINKS = [
  ['features', 'Features'],
  ['gallery', 'Gallery'],
  ['how', 'How it works'],
  ['faq', 'FAQ']
]

/* any hero-* or gallery-* file in src/assets/images becomes a slide */
const PHOTOS = Object.values(
  import.meta.glob('/src/assets/images/{hero,gallery}-*.{jpg,jpeg,png,webp}', {
    eager: true,
    import: 'default'
  })
) as string[]

const INFO = [
  [
    'Every property in one place',
    'Keep each unit with its rent, type and photos in one dashboard.'
  ],
  ['Know your tenants', 'Contacts, lease dates and rent status sit together.'],
  [
    'Never miss a renewal',
    'A timeline and calendar show which leases end next.'
  ],
  [
    'Collect rent with less chasing',
    'Open a ready-made WhatsApp reminder for pending rent.'
  ]
]

/* each slide: photo comes in from one side, text from the other */
function Gallery () {
  return (
    <section
      id='gallery'
      className='mx-auto max-w-6xl space-y-24 overflow-x-clip px-6 py-28'
    >
      {PHOTOS.map((img, i) => {
        const [title, text] = INFO[i % INFO.length]
        const side = i % 2 ? 1 : -1
        return (
          <div key={img} className='grid items-center gap-8 md:grid-cols-2'>
            <motion.div
              initial={{ opacity: 0, x: side * 200, rotate: side * 4 }}
              whileInView={{ opacity: 1, x: 0, rotate: 0 }}
              viewport={{ amount: 0.3 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className={`overflow-hidden rounded-[2.5rem] shadow-2xl ${
                i % 2 ? 'md:order-2' : ''
              }`}
            >
              <img
                src={img}
                alt={title}
                className='aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-105'
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: -side * 120 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ amount: 0.5 }}
              transition={{ duration: 0.8, delay: 0.15 }}
            >
              <h3 className='text-3xl font-black tracking-tighter md:text-5xl'>
                {title}
              </h3>
              <p className='mt-4 max-w-md text-lg opacity-70'>{text}</p>
            </motion.div>
          </div>
        )
      })}
    </section>
  )
}

/* hides on the way down, returns on the way up, tracks the current section */
function Navbar ({
  token,
  theme,
  onTheme
}: {
  token: string | null
  theme: number
  onTheme: (next: number) => void
}) {
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [active, setActive] = useState('')
  const [menu, setMenu] = useState(false)
  const [hover, setHover] = useState('')
  const [scrolled, setScrolled] = useState(false)

  useMotionValueEvent(scrollY, 'change', y => {
    setHidden(!menu && y > 300 && y > (scrollY.getPrevious() ?? 0))
    const current = [...LINKS].reverse().find(([id]) => {
      const el = document.getElementById(id)
      return el && el.getBoundingClientRect().top < window.innerHeight / 2
    })
    setActive(current?.[0] ?? '')
    setScrolled(y > 40)
  })

  return (
    <motion.nav
      animate={{ y: hidden ? -100 : 0 }}
      className={`fixed inset-x-0 top-4 z-50 mx-auto w-[min(64rem,92vw)] rounded-[2rem] border p-2 text-[var(--ink)] transition-colors duration-500 ${
        scrolled || menu
          ? 'border-[var(--ink)]/10 bg-[var(--bg)]/70 shadow-lg backdrop-blur-xl'
          : 'border-transparent bg-transparent'
      }`}
    >
      <div className='flex items-center justify-between'>
        <a
          href='#'
          className='flex items-center gap-2 font-black tracking-tight'
        >
          <motion.span
            whileHover={{ rotate: 360, scale: 1.15 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className='grid h-9 w-9 place-items-center rounded-full bg-[var(--accent)] text-sm text-[var(--panel)]'
          >
            LF
          </motion.span>
          <span className='hidden sm:inline'>LeaseFlow</span>
        </a>
        <div
          className='hidden text-sm md:flex'
          onMouseLeave={() => setHover('')}
        >
          {LINKS.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              onMouseEnter={() => setHover(id)}
              className={`group relative px-4 py-2 font-semibold ${
                (hover || active) === id ? 'text-[var(--panel)]' : ''
              }`}
            >
              {(hover || active) === id && (
                <motion.span
                  layoutId='pill'
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                  className='absolute inset-0 rounded-full bg-[var(--accent)]'
                />
              )}
              {/* text rolls upward on hover */}
              <span className='relative block h-5 overflow-hidden leading-5'>
                <span className='block transition-transform duration-300 group-hover:-translate-y-5'>
                  {label}
                  <span aria-hidden className='block'>
                    {label}
                  </span>
                </span>
              </span>
            </a>
          ))}
        </div>
        <div className='flex items-center gap-2 text-sm font-semibold'>
          <button
            role='switch'
            aria-checked={theme % 2 === 1}
            aria-label='Dark mode'
            onClick={() => onTheme(theme ^ 1)}
            className={`relative h-8 w-14 shrink-0 overflow-hidden rounded-full transition-colors duration-500 ${
              theme % 2 ? 'bg-[#1b2150]' : 'bg-[#8fd3ff]'
            }`}
          >
            {theme % 2 === 1 && (
              <span className='absolute left-2 top-1 text-[10px] text-white'>
                ✦ ✧
              </span>
            )}
            <motion.span
              animate={{ x: theme % 2 ? 24 : 0, rotate: theme % 2 ? 360 : 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className='absolute left-1 top-1 block h-6 w-6 overflow-hidden rounded-full bg-[#ffc83d]'
            >
              <motion.span
                animate={{ x: theme % 2 ? 7 : 28, y: -4 }}
                className={`block h-6 w-6 rounded-full ${
                  theme % 2 ? 'bg-[#1b2150]' : 'bg-[#8fd3ff]'
                }`}
              />
            </motion.span>
          </button>
          <button
            onClick={() => onTheme((theme + 2) % THEMES.length)}
            aria-label='Change colour'
            title={THEMES[theme].name}
            className='h-6 w-6 shrink-0 rounded-full border-2 border-white shadow transition-transform hover:scale-125'
            style={{
              background: 'conic-gradient(#c6f432, #5eead4, #ffb347, #c6f432)'
            }}
          />
          {!token && (
            <Link to='/login' className='hidden px-2 sm:block'>
              Sign in
            </Link>
          )}
          <Link
            to={token ? '/dashboard' : '/register'}
            className='relative overflow-hidden rounded-full bg-[var(--ink)] px-4 py-2 font-bold text-[var(--bg)] transition hover:scale-105 after:absolute after:inset-y-0 after:-left-10 after:w-8 after:skew-x-[-20deg] after:bg-white/40 after:transition-all after:duration-500 hover:after:left-[120%]'
          >
            {token ? 'Dashboard' : 'Get started'}
          </Link>
          <button
            onClick={() => setMenu(!menu)}
            aria-label='Menu'
            aria-expanded={menu}
            className='grid h-9 w-9 place-items-center rounded-full bg-[var(--ink)]/10 md:hidden'
          >
            <PlusIcon
              size={18}
              weight='bold'
              className={`transition-transform ${menu ? 'rotate-45' : ''}`}
            />
          </button>
        </div>
      </div>
      {menu && (
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: 'auto' }}
          className='overflow-hidden md:hidden'
        >
          {[...LINKS.map(([id, l]) => [`#${id}`, l])].map(([href, label]) => (
            <a
              key={href}
              href={href}
              onClick={() => setMenu(false)}
              className='block px-4 py-3 text-lg font-semibold'
            >
              {label}
            </a>
          ))}
          {!token && (
            <Link to='/login' className='block px-4 py-3 text-lg font-semibold'>
              Sign in
            </Link>
          )}
        </motion.div>
      )}
    </motion.nav>
  )
}

const JOURNEY = [
  ['Move in', 'Save the tenant, unit and lease dates.'],
  ['Every month', 'See whether rent is paid or pending.'],
  ['Running late', 'Send a WhatsApp reminder in one tap.'],
  ['Renewal', 'Spot the leases ending soon on the calendar.']
]

/* a line that draws itself down the life of a lease */
function Timeline () {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.7', 'end 0.6']
  })
  return (
    <section className='mx-auto max-w-4xl px-6 py-28'>
      <h2 className='mb-16 text-4xl font-black tracking-tighter md:text-6xl'>
        The life of a lease
      </h2>
      <div ref={ref} className='relative'>
        <motion.div
          style={{ scaleY: scrollYProgress }}
          className='absolute bottom-0 left-3 top-0 w-1 origin-top rounded-full bg-[var(--ink)]'
        />
        {JOURNEY.map(([title, desc]) => (
          <motion.div
            key={title}
            initial={{ opacity: 0.15, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ margin: '0px 0px -35% 0px' }}
            className='relative min-h-[35vh] pl-16'
          >
            <span className='absolute left-0 top-1 h-7 w-7 rounded-full border-4 border-[var(--ink)] bg-[var(--accent)]' />
            <h3 className='text-3xl font-bold md:text-5xl'>{title}</h3>
            <p className='mt-3 text-lg text-[var(--ink)]/65'>{desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

/* photo and giant words drift at different speeds */
function Parallax () {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start']
  })
  const y = useTransform(scrollYProgress, [0, 1], ['-15%', '15%'])
  const x = useTransform(scrollYProgress, [0, 1], ['20%', '-20%'])
  return (
    <section
      ref={ref}
      className='relative mx-4 grid h-[90vh] place-items-center overflow-hidden rounded-[3rem]'
    >
      <motion.img
        src={home3}
        alt=''
        style={{ y }}
        className='absolute inset-0 h-full w-full scale-[1.35] object-cover'
      />
      <div className='absolute inset-0 bg-black/35' />
      <motion.p
        style={{ x }}
        className='relative whitespace-nowrap text-7xl font-black tracking-tighter text-white md:text-[10rem]'
      >
        Less chasing. More living.
      </motion.p>
    </section>
  )
}

/* save your screenshot as src/assets/images/dashboard.png (or .jpg) */
const SHOT = Object.values(
  import.meta.glob('/src/assets/images/dashboard.{png,jpg,jpeg,webp}', {
    eager: true,
    import: 'default'
  })
)[0] as string | undefined

/* the laptop screen tilts upright as you scroll */
function Laptop () {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center']
  })
  const rotateX = useTransform(scrollYProgress, [0, 1], [45, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [0.8, 1])
  return (
    <section className='mx-auto max-w-5xl px-6 py-28'>
      <h2 className='mb-14 text-center text-4xl font-black tracking-tighter md:text-6xl'>
        See your dashboard
      </h2>
      <div ref={ref} style={{ perspective: 1200 }}>
        {/* browser window that takes the screenshot's own shape, so nothing is cropped */}
        <motion.div
          style={{ rotateX, scale, transformOrigin: 'bottom' }}
          className='overflow-hidden rounded-3xl border border-white/10 bg-[#14161c] p-2 shadow-[0_40px_90px_-20px_rgba(0,0,0,0.45),0_0_70px_-10px_var(--accent)] md:p-3'
        >
          <div className='flex items-center gap-2 px-2 pb-2 md:pb-3'>
            <span className='h-3 w-3 rounded-full bg-[#ff5f57]' />
            <span className='h-3 w-3 rounded-full bg-[#febc2e]' />
            <span className='h-3 w-3 rounded-full bg-[#28c840]' />
            <span className='mx-auto rounded-full bg-white/10 px-6 py-1 text-xs text-white/60'>
              LeaseFlow
            </span>
          </div>
          {SHOT ? (
            <img
              src={SHOT}
              alt='LeaseFlow dashboard'
              className='block h-auto w-full rounded-2xl'
            />
          ) : (
            <p className='grid aspect-video place-items-center rounded-2xl bg-white px-4 text-center text-sm text-[#111]'>
              Add dashboard.png to src/assets/images
            </p>
          )}
        </motion.div>
      </div>
    </section>
  )
}

const COMPARE = [
  ['Rent status', 'Checking rows and messages', 'Paid and pending at a glance'],
  ['Lease end dates', 'Easy to forget', 'Timeline and calendar'],
  ['Reminders', 'Typed again each time', 'Ready-made WhatsApp message'],
  ['Reports', 'Built by hand', 'Rent roll, occupancy and collection charts']
]

function Compare () {
  return (
    <section className='mx-auto max-w-4xl px-6 py-28'>
      <h2 className='mb-12 text-4xl font-black tracking-tighter md:text-6xl'>
        Spreadsheet or LeaseFlow?
      </h2>
      {COMPARE.map(([topic, old, now], i) => (
        <motion.div
          key={topic}
          initial={{ opacity: 0, x: i % 2 ? 80 : -80 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          className='mb-4 grid gap-3 rounded-3xl border border-[var(--ink)]/15 p-5 md:grid-cols-3 md:items-center'
        >
          <h3 className='text-xl font-bold'>{topic}</h3>
          <p className='line-through opacity-50'>{old}</p>
          <p className='rounded-2xl bg-[var(--accent)] px-4 py-3 font-semibold text-[var(--panel)]'>
            {now}
          </p>
        </motion.div>
      ))}
    </section>
  )
}

const LandingPage = () => {
  const token = localStorage.getItem('token')
  const [open, setOpen] = useState<number | null>(0)
  const { scrollYProgress } = useScroll()
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('lf-theme')
    if (saved !== null) return Number(saved) % THEMES.length
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 1 : 0
  })
  const { bg, ink, panel, accent } = THEMES[theme]
  const changeTheme = (next: number) => {
    localStorage.setItem('lf-theme', String(next))
    setTheme(next)
  }

  return (
    <MotionConfig reducedMotion='user'>
      {/* overflow-x-clip, not hidden: hidden would break sticky */}
      <div
        style={
          {
            '--bg': bg,
            '--ink': ink,
            '--panel': panel,
            '--accent': accent
          } as React.CSSProperties
        }
        className='min-h-screen overflow-x-clip transition-colors duration-500 bg-[var(--bg)] text-[var(--ink)] antialiased'
      >
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&display=swap');
          h1, h2, h3 { font-family: 'Bricolage Grotesque', system-ui, sans-serif; }
        `}</style>
        <motion.div
          style={{ scaleX: scrollYProgress }}
          className='fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-[var(--accent)]'
        />

        <Navbar token={token} theme={theme} onTheme={changeTheme} />

        <Hero />
        <Marquee />
        <Statement />
        <Features />
        <Laptop />
        <Gallery />
        <Compare />
        <Parallax />
        <Timeline />

        {/* steps: cards stack over each other */}
        <section id='how' className='mx-auto max-w-5xl px-6 py-28'>
          <h2 className='mb-12 text-4xl font-black tracking-tighter md:text-6xl'>
            Up and running in minutes
          </h2>
          {STEPS.map((s, i) => (
            <StepCard key={s.title} step={s} i={i} />
          ))}
        </section>

        <section id='faq' className='mx-auto max-w-3xl px-6 py-24'>
          <h2 className='mb-8 text-4xl font-black tracking-tighter'>
            Questions, answered
          </h2>
          {FAQ.map(([q, a], i) => (
            <div key={q} className='border-b border-[var(--ink)]/15'>
              <button
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
                className='flex w-full items-center justify-between gap-4 py-6 text-left text-lg font-semibold'
              >
                {q}
                <PlusIcon
                  size={20}
                  weight='bold'
                  className={`shrink-0 transition-transform ${
                    open === i ? 'rotate-45' : ''
                  }`}
                />
              </button>
              <motion.div
                initial={false}
                animate={{ height: open === i ? 'auto' : 0 }}
                className='overflow-hidden'
              >
                <p className='pb-6 text-[var(--ink)]/65'>{a}</p>
              </motion.div>
            </div>
          ))}
        </section>

        <motion.section
          initial={{ clipPath: 'circle(0% at 50% 100%)' }}
          whileInView={{ clipPath: 'circle(150% at 50% 100%)' }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className='mx-4 mb-4 rounded-[3rem] bg-[var(--accent)] text-[var(--panel)] px-6 py-28 text-center'
        >
          <h2 className='text-5xl font-black tracking-tighter md:text-7xl'>
            Ready to get started?
          </h2>
          <p className='mt-4'>Free to try. No credit card required.</p>
          <Link
            to='/register'
            className={`${btn} mt-8 bg-[var(--panel)] text-white`}
          >
            Create your account <ArrowRightIcon size={16} weight='bold' />
          </Link>
        </motion.section>

        <footer className='py-8 text-center text-xs text-[var(--ink)]/50'>
          © {new Date().getFullYear()} LeaseFlow. Property management,
          simplified.
        </footer>
      </div>
    </MotionConfig>
  )
}

export default LandingPage

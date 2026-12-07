import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Link } from 'react-router-dom'
import {
  Buildings, FileText, HandCoins, SquaresFour, TrendUp, UsersThree,
  ArrowRight, CheckCircle, List, X,
} from '@phosphor-icons/react'

const ACCENT = '#c6f432'

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
]

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
}

/* ───────── Navbar — animated pill, centered ───────── */
const Navbar = () => {
  const [active, setActive] = useState<string>('#features')
  const [hovered, setHovered] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handler = () => {
      const y = window.scrollY + 120
      let current = NAV_LINKS[0].href
      for (const link of NAV_LINKS) {
        const el = document.querySelector(link.href) as HTMLElement | null
        if (el && el.offsetTop <= y) current = link.href
      }
      setActive(current)
    }
    window.addEventListener('scroll', handler, { passive: true })
    handler()
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <nav className='fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#05100f]/80 backdrop-blur-xl'>
      <div className='mx-auto flex h-16 max-w-7xl items-center px-5 md:px-8'>
        {/* logo */}
        <Link to='/' className='flex items-center gap-2'>
          <span
            className='grid h-8 w-8 place-items-center rounded-lg text-sm font-black text-black'
            style={{ background: ACCENT }}
          >
            L
          </span>
          <span className='text-sm font-semibold tracking-tight text-white'>LeaseFlow</span>
        </Link>

        {/* center nav — animated pill */}
        <div
          className='mx-auto hidden items-center gap-1 md:flex'
          onMouseLeave={() => setHovered(null)}
        >
          {NAV_LINKS.map((link) => {
            const isActive = active === link.href
            const showPill = hovered === link.href || (hovered === null && isActive)
            return (
              <a
                key={link.href}
                href={link.href}
                onMouseEnter={() => setHovered(link.href)}
                className='relative px-3.5 py-2 text-[13px] font-medium transition-colors'
              >
                {showPill && (
                  <motion.span
                    layoutId='nav-pill'
                    className='absolute inset-0 rounded-lg border border-[#c6f432]/40 bg-[#c6f432]/15 shadow-[0_0_20px_-4px_rgba(198,244,50,0.5)]'
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span
                  className={`relative z-10 ${
                    showPill ? 'text-[#c6f432]' : 'text-white/55 hover:text-white'
                  }`}
                >
                  {link.label}
                </span>
              </a>
            )
          })}
        </div>

        {/* right: auth + mobile toggle */}
        <div className='ml-auto flex items-center gap-2 md:ml-0'>
          <Link
            to='/login'
            className='hidden rounded-lg px-3 py-1.5 text-[13px] text-white/70 transition-colors hover:text-white sm:block'
          >
            Sign in
          </Link>
          <Link
            to='/register'
            className='rounded-lg px-3.5 py-1.5 text-[13px] font-semibold text-black transition-transform hover:scale-[1.03]'
            style={{ background: ACCENT }}
          >
            Get started
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className='grid h-9 w-9 place-items-center rounded-lg text-white/70 md:hidden'
            aria-label='Menu'
          >
            {mobileOpen ? <X size={18} /> : <List size={18} />}
          </button>
        </div>
      </div>

      {/* mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className='overflow-hidden border-t border-white/10 md:hidden'
          >
            <div className='flex flex-col p-4'>
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className='rounded-lg px-3 py-2 text-sm text-white/70 transition-colors hover:bg-white/5 hover:text-white'
                >
                  {link.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}

/* ───────── Hero ───────── */
const Hero = () => (
  <section className='relative mx-auto max-w-7xl px-5 pb-20 pt-32 text-center md:px-8 md:pt-40'>
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className='mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] text-white/60'
    >
      <span className='h-1.5 w-1.5 rounded-full' style={{ background: ACCENT }} />
      Built for small landlords
    </motion.div>

    <motion.h1
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.1 }}
      className='mx-auto max-w-4xl text-4xl font-bold leading-[1.05] tracking-tight text-white md:text-6xl'
    >
      Property management,{' '}
      <span style={{ color: ACCENT }}>without the spreadsheets.</span>
    </motion.h1>

    <motion.p
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.2 }}
      className='mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/55 md:text-lg'
    >
      Track properties, tenants, and rent payments in one clean dashboard. Know
      who paid, who owes, and whose lease is expiring — at a glance.
    </motion.p>

    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.3 }}
      className='mt-10 flex flex-wrap items-center justify-center gap-3'
    >
      <Link
        to='/register'
        className='group inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-black transition-transform hover:scale-[1.03]'
        style={{ background: ACCENT }}
      >
        Start free
        <ArrowRight size={16} weight='bold' className='transition-transform group-hover:translate-x-0.5' />
      </Link>
      <Link
        to='/login'
        className='rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-white/80 transition-colors hover:border-white/25 hover:text-white'
      >
        Sign in
      </Link>
    </motion.div>

    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.4 }}
      className='mx-auto mt-16 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] md:grid-cols-4'
    >
      {[
        { label: 'Properties', value: '5k+' },
        { label: 'Tenants tracked', value: '18k' },
        { label: 'Rent collected', value: '$4M' },
        { label: 'Countries', value: '12' },
      ].map((s) => (
        <div key={s.label} className='bg-[#05100f] px-4 py-5'>
          <p className='text-2xl font-semibold text-white'>{s.value}</p>
          <p className='mt-1 text-[11px] uppercase tracking-widest text-white/40'>{s.label}</p>
        </div>
      ))}
    </motion.div>
  </section>
)

/* ───────── Features ───────── */
const FEATURES = [
  { icon: Buildings, title: 'Properties', desc: 'Add buildings, units, and rent amounts in seconds.' },
  { icon: UsersThree, title: 'Tenants', desc: 'Track contacts, lease start & end dates, and rent status.' },
  { icon: HandCoins, title: 'Rent tracking', desc: 'See who paid, who owes, and send reminders in one click.' },
  { icon: FileText, title: 'Lease expiry', desc: 'Get warned before a lease runs out — colour-coded by urgency.' },
  { icon: TrendUp, title: 'Collection rate', desc: 'Monthly progress with charts. Know your % in real time.' },
  { icon: SquaresFour, title: 'One dashboard', desc: 'Properties, tenants, payments, leases — all in one view.' },
]

const Features = () => (
  <section id='features' className='mx-auto max-w-7xl scroll-mt-20 px-5 py-24 md:px-8'>
    <motion.div {...fadeUp} className='mb-12 text-center'>
      <p className='text-[11px] uppercase tracking-widest text-white/40'>Features</p>
      <h2 className='mt-2 text-3xl font-bold tracking-tight text-white md:text-4xl'>
        Everything a small landlord needs
      </h2>
      <p className='mx-auto mt-3 max-w-xl text-sm text-white/50'>
        No bloated enterprise features. Just the things you actually use every month.
      </p>
    </motion.div>

    <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
      {FEATURES.map((f, i) => (
        <motion.div
          key={f.title}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
          className='group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-[#c6f432]/30 hover:bg-[#c6f432]/[0.04]'
        >
          <f.icon size={26} weight='duotone' style={{ color: ACCENT }} />
          <h3 className='mt-4 text-base font-semibold text-white'>{f.title}</h3>
          <p className='mt-2 text-[13px] leading-relaxed text-white/50'>{f.desc}</p>
        </motion.div>
      ))}
    </div>
  </section>
)

/* ───────── How it works ───────── */
const STEPS = [
  { n: '01', title: 'Add your properties', desc: 'Name, address, type, and rent — done in under a minute.' },
  { n: '02', title: 'Invite your tenants', desc: 'Attach tenants with lease dates and contact info.' },
  { n: '03', title: 'Track rent monthly', desc: 'Mark rent paid, see who owes, watch collection rate climb.' },
]

const HowItWorks = () => (
  <section id='how' className='relative scroll-mt-20 border-y border-white/10 bg-white/[0.015] py-24'>
    <div className='mx-auto max-w-7xl px-5 md:px-8'>
      <motion.div {...fadeUp} className='mb-14 text-center'>
        <p className='text-[11px] uppercase tracking-widest text-white/40'>How it works</p>
        <h2 className='mt-2 text-3xl font-bold tracking-tight text-white md:text-4xl'>
          Up and running in 3 steps
        </h2>
      </motion.div>

      <div className='grid grid-cols-1 gap-8 md:grid-cols-3'>
        {STEPS.map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className='relative'
          >
            <span className='text-6xl font-black opacity-20' style={{ color: ACCENT }}>
              {s.n}
            </span>
            <h3 className='-mt-3 text-lg font-semibold text-white'>{s.title}</h3>
            <p className='mt-2 text-[13px] leading-relaxed text-white/50'>{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
)

/* ───────── Testimonials ───────── */
const TESTIMONIALS = [
  { quote: 'I used to track everything in WhatsApp. Now I open LeaseFlow once a month and know exactly where I stand.', name: 'Ahmed A.', role: '4 units · Riyadh' },
  { quote: 'The lease expiry alerts saved me from forgetting a renewal. Simple and does exactly what I need.', name: 'Fatima S.', role: '8 units · Jeddah' },
  { quote: "Finally an app that doesn't try to do everything. Properties, tenants, rent — that's it.", name: 'Khalid M.', role: '12 units · Dammam' },
]

const Testimonials = () => (
  <section id='testimonials' className='mx-auto max-w-7xl scroll-mt-20 px-5 py-24 md:px-8'>
    <motion.div {...fadeUp} className='mb-12 text-center'>
      <p className='text-[11px] uppercase tracking-widest text-white/40'>Testimonials</p>
      <h2 className='mt-2 text-3xl font-bold tracking-tight text-white md:text-4xl'>
        Landlords who switched
      </h2>
    </motion.div>

    <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
      {TESTIMONIALS.map((t, i) => (
        <motion.div
          key={t.name}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, delay: i * 0.08 }}
          className='rounded-2xl border border-white/10 bg-white/[0.03] p-6'
        >
          <p className='text-[13px] leading-relaxed text-white/70'>“{t.quote}”</p>
          <div className='mt-5 flex items-center gap-3'>
            <span
              className='grid h-8 w-8 place-items-center rounded-full text-[11px] font-bold'
              style={{ color: ACCENT, background: 'rgba(198,244,50,0.15)' }}
            >
              {t.name[0]}
            </span>
            <div>
              <p className='text-[12px] font-medium text-white'>{t.name}</p>
              <p className='text-[10px] text-white/40'>{t.role}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  </section>
)

/* ───────── CTA ───────── */
const CTA = () => (
  <section id='pricing' className='mx-auto max-w-7xl scroll-mt-20 px-5 py-24 md:px-8'>
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className='relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0a1e1c] to-[#05100f] p-10 text-center md:p-16'
    >
      <div
        className='pointer-events-none absolute inset-0 opacity-30'
        style={{
          background:
            'radial-gradient(60% 50% at 50% 0%, rgba(198,244,50,0.35), transparent 70%)',
        }}
      />
      <div className='relative'>
        <h2 className='text-3xl font-bold tracking-tight text-white md:text-4xl'>
          Ready to ditch the spreadsheet?
        </h2>
        <p className='mx-auto mt-3 max-w-xl text-sm text-white/55 md:text-base'>
          Free to start. No credit card. Own your data.
        </p>
        <div className='mt-8 flex flex-wrap items-center justify-center gap-3'>
          <Link
            to='/register'
            className='group inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-black transition-transform hover:scale-[1.03]'
            style={{ background: ACCENT }}
          >
            Create free account
            <ArrowRight size={16} weight='bold' className='transition-transform group-hover:translate-x-0.5' />
          </Link>
        </div>
        <ul className='mx-auto mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[12px] text-white/50'>
          {['No credit card', 'Free forever plan', 'Cancel anytime', 'Your data'].map((b) => (
            <li key={b} className='flex items-center gap-1.5'>
              <CheckCircle size={14} weight='fill' style={{ color: ACCENT }} />
              {b}
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  </section>
)

/* ───────── FAQ ───────── */
const FAQS = [
  { q: 'Is LeaseFlow free?', a: 'Yes — free to use for small landlords. No credit card required.' },
  { q: 'Do I need to install anything?', a: 'No. It runs entirely in your browser. Just sign up and log in.' },
  { q: 'Where is my data stored?', a: 'On a secure PostgreSQL database (Neon). Each account is isolated — no one else can see your data.' },
  { q: 'Can I export my data?', a: 'CSV export is coming soon. For now, everything is accessible in the app.' },
  { q: 'Does it work on mobile?', a: 'Yes. The dashboard is fully responsive and works on any phone or tablet.' },
]

const FAQ = () => (
  <section id='faq' className='scroll-mt-20 border-t border-white/10 bg-white/[0.015] py-24'>
    <div className='mx-auto max-w-3xl px-5 md:px-8'>
      <motion.div {...fadeUp} className='mb-10 text-center'>
        <p className='text-[11px] uppercase tracking-widest text-white/40'>FAQ</p>
        <h2 className='mt-2 text-3xl font-bold tracking-tight text-white md:text-4xl'>
          Common questions
        </h2>
      </motion.div>

      <div className='space-y-3'>
        {FAQS.map((f, i) => (
          <motion.details
            key={f.q}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className='group rounded-xl border border-white/10 bg-white/[0.03] p-4 open:border-[#c6f432]/30'
          >
            <summary className='flex cursor-pointer list-none items-center justify-between text-[14px] font-medium text-white'>
              {f.q}
              <span className='text-white/40 transition-transform group-open:rotate-180'>▾</span>
            </summary>
            <p className='mt-3 text-[13px] leading-relaxed text-white/55'>{f.a}</p>
          </motion.details>
        ))}
      </div>
    </div>
  </section>
)

/* ───────── Footer ───────── */
const Footer = () => (
  <footer className='border-t border-white/10 bg-[#04100e] py-10'>
    <div className='mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 md:flex-row md:px-8'>
      <div className='flex items-center gap-2'>
        <span
          className='grid h-7 w-7 place-items-center rounded-md text-[11px] font-black text-black'
          style={{ background: ACCENT }}
        >
          L
        </span>
        <span className='text-sm font-semibold text-white/80'>LeaseFlow</span>
      </div>
      <p className='text-[11px] text-white/40'>
        © {new Date().getFullYear()} LeaseFlow · Built for small landlords
      </p>
      <div className='flex items-center gap-4 text-[11px] text-white/50'>
        <a href='#features' className='transition-colors hover:text-white'>Features</a>
        <a href='#how' className='transition-colors hover:text-white'>How it works</a>
        <Link to='/login' className='transition-colors hover:text-white'>Sign in</Link>
      </div>
    </div>
  </footer>
)

/* ───────── page ───────── */
const LandingPage = () => (
  <div
    className='min-h-screen w-full bg-[#05100f] text-white'
    style={{
      backgroundImage:
        'radial-gradient(60% 50% at 20% 0%, rgba(198,244,50,0.14), transparent), radial-gradient(50% 40% at 100% 100%, rgba(20,120,110,0.25), transparent)',
    }}
  >
    <Navbar />
    <Hero />
    <Features />
    <HowItWorks />
    <Testimonials />
    <CTA />
    <FAQ />
    <Footer />
  </div>
)

export default LandingPage
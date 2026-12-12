const Panel = ({
  title,
  right,
  children,
  className = ''
}: {
  title?: string
  right?: React.ReactNode
  children: React.ReactNode
  className?: string
}) => (
  <section
    className={`rounded-2xl border border-white/10 bg-linear-to-b from-white/6 to-white/2 p-4 sm:p-5 backdrop-blur ${className}`}
  >
    {title && (
      <div className='mb-4 flex items-center justify-between gap-3'>
        <h2 className='text-[11px] font-semibold uppercase tracking-widest text-white/45'>
          {title}
        </h2>
        {right}
      </div>
    )}
    {children}
  </section>
)

export default Panel

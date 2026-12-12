import { useEffect, useRef } from 'react'
import { animate } from 'motion/react'

function CountUp ({
  value,
  prefix = '',
  suffix = ''
}: {
  value: number
  prefix?: string
  suffix?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const c = animate(0, value, {
      duration: 0.9,
      ease: 'easeOut',
      onUpdate: v => {
        if (ref.current)
          ref.current.textContent = `${prefix}${Math.round(v).toLocaleString(
            'en-US'
          )}${suffix}`
      }
    })
    return () => c.stop()
  }, [value, prefix, suffix])
  return (
    <span ref={ref}>
      {prefix}
      {value.toLocaleString('en-US')}
      {suffix}
    </span>
  )
}

export default CountUp

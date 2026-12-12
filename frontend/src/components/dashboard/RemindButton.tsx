import { WhatsappLogoIcon } from '@phosphor-icons/react'
import { waLink } from './utils'
import type { Tenant } from '@/types'

const RemindButton = ({ t, template }: { t: Tenant; template: string }) => {
  const href = waLink(t, template)
  return href ? (
    <a
      href={href}
      target='_blank'
      rel='noreferrer'
      className='flex items-center gap-1.5 rounded-lg bg-[#c6f432]/15 px-2.5 py-1 text-[10px] font-medium text-[#c6f432] transition hover:bg-[#c6f432]/25'
    >
      <WhatsappLogoIcon size={14} weight='fill' /> Remind
    </a>
  ) : (
    <span className='text-[10px] text-white/30'>No phone</span>
  )
}

export default RemindButton
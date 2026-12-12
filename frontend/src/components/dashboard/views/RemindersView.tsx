import { useState } from 'react'
import { CheckCircleIcon, CopyIcon } from '@phosphor-icons/react'
import Panel from '../Panel'
import Empty from '../Empty'
import RemindButton from '../RemindButton'
import { DEFAULT_TEMPLATE } from '../config'
import { inputCls } from '@/components/ui/form-kit'
import type { Tenant } from '@/types'

function RemindersView ({
  pending,
  template,
  setTemplate
}: {
  pending: Tenant[]
  template: string
  setTemplate: (s: string) => void
}) {
  const [copied, setCopied] = useState<string | null>(null)
  const copy = (t: Tenant) => {
    navigator.clipboard?.writeText(template.replaceAll('{name}', t.name))
    setCopied(String(t.id))
    setTimeout(() => setCopied(null), 1500)
  }
  return (
    <div className='grid gap-4 xl:grid-cols-5'>
      <Panel
        title='Message template'
        className='xl:col-span-2'
        right={
          <button
            onClick={() => setTemplate(DEFAULT_TEMPLATE)}
            className='text-[10px] text-white/40 hover:text-white'
          >
            Reset
          </button>
        }
      >
        <textarea
          value={template}
          onChange={e => setTemplate(e.target.value)}
          rows={6}
          className={`${inputCls} h-auto resize-none py-3 leading-relaxed`}
        />
        <p className='mt-2 text-[11px] text-white/40'>
          Use <code className='text-[#c6f432]'>{'{name}'}</code> to insert the
          tenant name. Saudi numbers like 05xxxxxxxx are converted
          automatically.
        </p>
        <div className='mt-4 rounded-xl border border-white/10 bg-black/25 p-3 text-[12px] text-white/70'>
          <p className='mb-1 text-[10px] uppercase tracking-widest text-white/35'>
            Preview
          </p>
          {template.replaceAll('{name}', pending[0]?.name ?? 'Ahmed')}
        </div>
      </Panel>
      <Panel
        title={`Pending rent · ${pending.length}`}
        className='xl:col-span-3'
      >
        {pending.length === 0 ? (
          <Empty>Everyone has paid. Nothing to send.</Empty>
        ) : (
          <ul className='divide-y divide-white/5'>
            {pending.map(t => (
              <li key={t.id} className='flex items-center gap-3 py-2.5'>
                <span className='grid h-8 w-8 place-items-center rounded-full bg-white/10 text-[11px] font-semibold'>
                  {t.name[0]?.toUpperCase()}
                </span>
                <div className='flex-1'>
                  <p className='text-[13px]'>{t.name}</p>
                  <p className='text-[11px] text-white/40'>{t.phone}</p>
                </div>
                <button
                  onClick={() => copy(t)}
                  className='flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] text-white/50 hover:bg-white/10 hover:text-white'
                >
                  {copied === String(t.id) ? (
                    <CheckCircleIcon size={13} className='text-[#c6f432]' />
                  ) : (
                    <CopyIcon size={13} />
                  )}{' '}
                  Copy
                </button>
                <RemindButton t={t} template={template} />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}

export default RemindersView
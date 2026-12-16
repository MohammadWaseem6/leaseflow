import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import usePayments from '@/hooks/usePayments'
import type { Tenant, PaymentMethod } from '@/types'

const currentMonth = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const TenantPayments = ({
  tenant,
  rent,
  onChanged,
}: {
  tenant: Tenant
  rent: number
  onChanged?: () => void
}) => {
  const { payments, loading, error, loadForTenant, add, remove } = usePayments()
  const [amount, setAmount] = useState('')
  const [month, setMonth] = useState(currentMonth())
  const [method, setMethod] = useState<PaymentMethod>('bank')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadForTenant(tenant.id)
  }, [tenant.id])

  const monthPayments = payments.filter(p => p.month === month)
  const paidThisMonth = monthPayments.reduce((s, p) => s + Number(p.amount), 0)
  const balance = Math.max(0, rent - paidThisMonth)
  const status = paidThisMonth <= 0 ? 'unpaid' : balance === 0 ? 'paid' : 'partial'

  const handleAdd = async () => {
    if (!amount || Number(amount) <= 0) return
    setSaving(true)
    await add({
      tenant_id: tenant.id,
      amount: Number(amount),
      month,
      method,
    })
    setAmount('')
    setSaving(false)
    onChanged?.()
  }

  return (
    <div className='space-y-4 rounded-xl border border-white/10 bg-white/[0.03] p-4'>
      <div>
        <p className='text-[13px] font-medium'>{tenant.name}</p>
        <p className='text-[11px] text-white/40'>Monthly rent: SAR {rent}</p>
      </div>

      {/* Balance summary */}
      <div className='grid grid-cols-3 gap-3 text-center'>
        <div className='rounded-lg border border-white/10 bg-black/20 p-3'>
          <p className='text-[10px] uppercase tracking-widest text-white/40'>Rent due</p>
          <p className='mt-1 text-lg font-semibold'>SAR {rent}</p>
        </div>
        <div className='rounded-lg border border-white/10 bg-black/20 p-3'>
          <p className='text-[10px] uppercase tracking-widest text-white/40'>Paid</p>
          <p className='mt-1 text-lg font-semibold text-[#c6f432]'>SAR {paidThisMonth}</p>
        </div>
        <div className='rounded-lg border border-white/10 bg-black/20 p-3'>
          <p className='text-[10px] uppercase tracking-widest text-white/40'>Balance</p>
          <p className={`mt-1 text-lg font-semibold ${balance > 0 ? 'text-amber-300' : 'text-[#c6f432]'}`}>
            SAR {balance}
          </p>
        </div>
      </div>

      <p className='text-[11px]'>
        Status for {month}:{' '}
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
            status === 'paid'
              ? 'bg-[#c6f432]/15 text-[#c6f432]'
              : status === 'partial'
              ? 'bg-amber-500/15 text-amber-300'
              : 'bg-rose-500/15 text-rose-300'
          }`}
        >
          {status.toUpperCase()}
        </span>
      </p>

      {/* Add payment form */}
      <div className='space-y-3 rounded-lg border border-white/10 bg-black/20 p-3'>
        <p className='text-[11px] uppercase tracking-widest text-white/40'>Record payment</p>
        <div className='grid grid-cols-2 gap-3'>
          <div>
            <Label className='text-[11px] text-white/60'>Amount (SAR)</Label>
            <Input
              type='number'
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder={String(balance || rent)}
              className='mt-1 border-white/10 bg-white/5 text-white'
            />
          </div>
          <div>
            <Label className='text-[11px] text-white/60'>Month</Label>
            <Input
              type='month'
              value={month}
              onChange={e => setMonth(e.target.value)}
              className='mt-1 border-white/10 bg-white/5 text-white'
            />
          </div>
        </div>
        <div className='flex items-end gap-3'>
          <div className='flex-1'>
            <Label className='text-[11px] text-white/60'>Method</Label>
            <select
              value={method}
              onChange={e => setMethod(e.target.value as PaymentMethod)}
              className='mt-1 h-9 w-full rounded-md border border-white/10 bg-white/5 px-2 text-sm text-white'
            >
              <option value='bank'>Bank transfer</option>
              <option value='cash'>Cash</option>
              <option value='card'>Card</option>
            </select>
          </div>
          <Button onClick={handleAdd} disabled={saving || !amount}>
            {saving ? 'Saving...' : 'Add payment'}
          </Button>
        </div>
      </div>

      {/* Payment history for the selected month */}
      {loading && <p className='text-[11px] text-white/40'>Loading payments...</p>}
      {error && <p className='text-[11px] text-rose-400'>{error}</p>}

      {monthPayments.length > 0 && (
        <div className='space-y-2'>
          <p className='text-[11px] uppercase tracking-widest text-white/40'>
            Payments · {month}
          </p>
          <ul className='divide-y divide-white/5 rounded-lg border border-white/10 bg-black/20'>
            {monthPayments.map(p => (
              <li key={p.id} className='flex items-center gap-3 p-2.5 text-[12px]'>
                <span className='font-medium'>SAR {p.amount}</span>
                <span className='text-white/40 capitalize'>{p.method}</span>
                <span className='ml-auto text-[10px] text-white/30'>
                  {new Date(p.paid_at).toLocaleDateString()}
                </span>
                <button
                  onClick={async () => {
                    await remove(p.id, tenant.id)
                    onChanged?.()
                  }}
                  className='rounded px-2 py-0.5 text-[10px] text-white/50 hover:bg-rose-500/15 hover:text-rose-300'
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default TenantPayments
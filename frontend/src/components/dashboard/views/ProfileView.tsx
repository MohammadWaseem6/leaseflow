import { useState } from 'react'
import Panel from '../Panel'
import { updateMe } from '@/api/auth'
import { inputCls } from '@/components/ui/form-kit'
import type { User } from '@/types'

const ProfileView = ({
  user,
  onUpdate
}: {
  user: User | null
  onUpdate: (u: User) => void
}) => {
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const handleSave = async () => {
    if (!name.trim() || !email.trim()) return
    setSaving(true)
    setMessage('')
    try {
      const updated = await updateMe({
        name,
        email,
        avatar_url: avatarUrl || null
      })
      onUpdate(updated)
      setMessage('Profile updated successfully!')
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : 'Failed to update profile'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className='max-w-2xl'>
      <Panel title='My Profile'>
        <div className='space-y-6'>
          {/* Avatar Section */}
          <div className='flex items-center gap-6'>
            <div className='h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-white/10 bg-white/5 grid place-items-center'>
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt='Avatar'
                  className='h-full w-full object-cover'
                />
              ) : (
                <span className='text-2xl font-bold text-[#c6f432]'>
                  {name.substring(0, 2).toUpperCase() || '??'}
                </span>
              )}
            </div>
            <div className='flex-1 space-y-2'>
              <label className='text-[12px] font-medium text-white/70'>
                Profile Picture URL
              </label>
              <input
                value={avatarUrl}
                onChange={e => setAvatarUrl(e.target.value)}
                placeholder='https://example.com/your-photo.jpg'
                className={inputCls}
              />
              <p className='text-[10px] text-white/40'>
                Paste an image URL to update your photo.
              </p>
            </div>
          </div>

          <hr className='border-white/10' />

          {/* Details Section */}
          <div className='space-y-4'>
            <div className='space-y-2'>
              <label className='text-[12px] font-medium text-white/70'>
                Full Name
              </label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                className={inputCls}
              />
            </div>
            <div className='space-y-2'>
              <label className='text-[12px] font-medium text-white/70'>
                Email Address
              </label>
              <input
                type='email'
                value={email}
                onChange={e => setEmail(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          {message && (
            <p
              className={`text-[13px] ${
                message.includes('success') ? 'text-[#c6f432]' : 'text-rose-400'
              }`}
            >
              {message}
            </p>
          )}

          <button
            onClick={handleSave}
            disabled={saving}
            className='rounded-lg bg-[#c6f432] px-6 py-2 text-sm font-bold text-black transition hover:brightness-110 disabled:opacity-50'
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </Panel>
    </div>
  )
}

export default ProfileView

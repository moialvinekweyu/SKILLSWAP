import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { updateProfile, upsertSkillsAndRelations } from '../features/profiles'

export function Onboarding() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [city, setCity] = useState('')
  const [timezone, setTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone)
  const [teach, setTeach] = useState('Guitar, Python')
  const [learn, setLearn] = useState('Spanish, UI Design')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (loading) return <p>Loading...</p>
  if (!user) {
    navigate('/auth')
    return null
  }

  return (
    <section className="max-w-2xl">
      <h1 className="text-2xl font-semibold">Complete your profile</h1>
      <p className="mt-2 text-slate-600">Tell others what you can teach and what you want to learn.</p>
      <form
        className="mt-6 grid gap-4"
        onSubmit={async (e) => {
          e.preventDefault()
          setSaving(true)
          setError(null)
          try {
            await updateProfile({ name, bio, location_city: city, timezone })
            await upsertSkillsAndRelations(
              teach.split(',').map((s) => s.trim()),
              learn.split(',').map((s) => s.trim())
            )
            navigate('/discover')
          } catch (err: any) {
            setError(err.message || 'Failed to save')
          } finally {
            setSaving(false)
          }
        }}
      >
        <label className="grid gap-1">
          <span className="text-sm text-slate-700">Name</span>
          <input className="rounded border px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="grid gap-1">
          <span className="text-sm text-slate-700">Bio</span>
          <textarea className="rounded border px-3 py-2" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1">
            <span className="text-sm text-slate-700">City</span>
            <input className="rounded border px-3 py-2" value={city} onChange={(e) => setCity(e.target.value)} />
          </label>
          <label className="grid gap-1">
            <span className="text-sm text-slate-700">Timezone</span>
            <input className="rounded border px-3 py-2" value={timezone} onChange={(e) => setTimezone(e.target.value)} />
          </label>
        </div>
        <label className="grid gap-1">
          <span className="text-sm text-slate-700">Skills you can teach (comma-separated)</span>
          <input className="rounded border px-3 py-2" value={teach} onChange={(e) => setTeach(e.target.value)} />
        </label>
        <label className="grid gap-1">
          <span className="text-sm text-slate-700">Skills you want to learn (comma-separated)</span>
          <input className="rounded border px-3 py-2" value={learn} onChange={(e) => setLearn(e.target.value)} />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={saving} className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-60">
          {saving ? 'Saving...' : 'Save and continue'}
        </button>
      </form>
    </section>
  )
}

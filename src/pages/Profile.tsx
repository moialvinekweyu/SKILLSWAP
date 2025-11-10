import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { createBooking } from '../features/bookings'

export function Profile() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  return (
    <section>
      <h1 className="text-2xl font-semibold">Profile</h1>
      <p className="mt-2 text-slate-600">User ID: {id}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2 rounded-lg border bg-white p-4">
          <h2 className="font-semibold">About</h2>
          <p className="text-sm text-slate-600">Bio and details will appear here.</p>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <h2 className="font-semibold">Actions</h2>
          <button
            className="mt-2 w-full rounded bg-indigo-600 px-3 py-2 text-white"
            onClick={async () => {
              if (!id) return
              if (!user) {
                navigate('/auth')
                return
              }
              const res = await createBooking({ responderId: id, mode: 'online' })
              if (res?.id) navigate(`/chat/${res.id}`)
            }}
          >
            Request Swap
          </button>
        </div>
      </div>
    </section>
  )
}

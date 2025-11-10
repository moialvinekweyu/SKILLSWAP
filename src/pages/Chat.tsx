import { useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export function Chat() {
  const { bookingId } = useParams<{ bookingId: string }>()
  const [jitsiUrl, setJitsiUrl] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    async function load() {
      if (!bookingId) return
      const { data } = await supabase.from('bookings').select('jitsi_room_url').eq('id', bookingId).single()
      if (mounted) setJitsiUrl(data?.jitsi_room_url ?? null)
    }
    load()
    return () => { mounted = false }
  }, [bookingId])

  return (
    <section className="grid gap-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Chat</h1>
          <p className="text-slate-600">Booking: {bookingId}</p>
        </div>
        {jitsiUrl && (
          <a href={jitsiUrl} target="_blank" rel="noreferrer" className="rounded bg-emerald-600 px-4 py-2 text-white">
            Join Call
          </a>
        )}
      </header>
      <div className="h-80 rounded-lg border bg-white p-4">
        <p className="text-sm text-slate-500">Messages will appear here.</p>
      </div>
      <div className="flex gap-2">
        <input className="flex-1 rounded border px-3 py-2" placeholder="Type a message..." />
        <button className="rounded bg-indigo-600 px-4 py-2 text-white">Send</button>
      </div>
    </section>
  )
}

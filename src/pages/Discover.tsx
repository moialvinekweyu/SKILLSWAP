import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

type Card = { id: string, name: string, teaches: string[], wants: string[], rating?: number, mode: string }

const mockCards: Card[] = [
  { id: '1', name: 'Aisha K', teaches: ['Guitar'], wants: ['Spanish'], rating: 4.8, mode: 'Online' },
  { id: '2', name: 'Brian M', teaches: ['Python'], wants: ['UI Design'], rating: 4.6, mode: '2 km' },
]

export function Discover() {
  const [cards, setCards] = useState<Card[] | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        // Try to fetch real profiles; if using fallback client, this returns null and we use mocks
        const { data: profiles, error } = await supabase.from('profiles').select('id, name, rating_avg, rating_count').limit(20) as any
        if (error || !profiles) throw error || new Error('No data')
        const mapped: Card[] = profiles.map((p: any) => ({ id: p.id, name: p.name || 'Anonymous', teaches: ['—'], wants: ['—'], rating: p.rating_avg ?? undefined, mode: 'Online' }))
        if (mounted) setCards(mapped)
      } catch {
        if (mounted) setCards(mockCards)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  return (
    <section>
      <h1 className="text-2xl font-semibold">Discover</h1>
      <p className="mt-2 text-slate-600">Find people to swap skills with.</p>
      {loading && <p className="mt-6 text-sm text-slate-500">Loading...</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {(cards ?? mockCards).map((c) => (
          <div key={c.id} className="rounded-lg border bg-white p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">{c.name}</h3>
                <p className="text-sm text-slate-600">Teaches: {c.teaches.join(', ')} · Wants: {c.wants.join(', ')}</p>
              </div>
              <div className="text-sm text-slate-500">{c.mode}{c.rating ? ` · ★${c.rating}` : ''}</div>
            </div>
            <div className="mt-4 flex gap-2">
              <Link to={`/profile/${c.id}`} className="rounded bg-slate-900 px-3 py-1.5 text-white">View</Link>
              <Link to={`/profile/${c.id}`} className="rounded bg-indigo-600 px-3 py-1.5 text-white">Request Swap</Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

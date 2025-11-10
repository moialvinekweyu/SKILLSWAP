export function Bookings() {
  const items = [
    { id: 'b1', date: '2025-11-15 17:00', skill: 'Guitar', status: 'accepted' },
    { id: 'b2', date: '2025-11-18 19:00', skill: 'Spanish', status: 'requested' },
  ]
  return (
    <section>
      <h1 className="text-2xl font-semibold">Bookings</h1>
      <div className="mt-6 divide-y rounded-lg border bg-white">
        {items.map((b) => (
          <div key={b.id} className="flex items-center justify-between p-4">
            <div>
              <p className="font-medium">{b.skill}</p>
              <p className="text-sm text-slate-600">{b.date}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-slate-100 px-2 py-1 text-xs capitalize text-slate-700">{b.status}</span>
              <a href={`/chat/${b.id}`} className="rounded bg-indigo-600 px-3 py-1.5 text-sm text-white">Open Chat</a>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

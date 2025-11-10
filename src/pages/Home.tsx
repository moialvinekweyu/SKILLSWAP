export function Home() {
  return (
    <section>
      <h1 className="text-3xl font-bold">SkillSwap</h1>
      <p className="mt-2 text-slate-600">Learn by teaching. Teach by learning.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border bg-white p-4">
          <h2 className="font-semibold">Create your profile</h2>
          <p className="text-sm text-slate-600">List skills you can teach and those you want to learn.</p>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <h2 className="font-semibold">Discover people</h2>
          <p className="text-sm text-slate-600">Match by skill and availability, online or in-person.</p>
        </div>
      </div>
    </section>
  )
}

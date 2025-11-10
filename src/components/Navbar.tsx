import { Link, NavLink } from 'react-router-dom'
import { GraduationCap, MessageSquare, CalendarDays, Search } from 'lucide-react'

export function Navbar() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-md text-sm font-medium ${isActive ? 'bg-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-100'}`

  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <GraduationCap className="h-6 w-6 text-indigo-600" />
          <span className="text-lg font-semibold">SkillSwap</span>
        </Link>
        <nav className="flex items-center gap-2">
          <NavLink to="/discover" className={linkClass}>
            <div className="flex items-center gap-1"><Search className="h-4 w-4" /> Discover</div>
          </NavLink>
          <NavLink to="/bookings" className={linkClass}>
            <div className="flex items-center gap-1"><CalendarDays className="h-4 w-4" /> Bookings</div>
          </NavLink>
          <NavLink to="/chat/demo" className={linkClass}>
            <div className="flex items-center gap-1"><MessageSquare className="h-4 w-4" /> Chat</div>
          </NavLink>
        </nav>
      </div>
    </header>
  )
}

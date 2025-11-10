import { Route, Routes, Link } from 'react-router-dom'
import { Home } from './pages/Home'
import { Discover } from './pages/Discover'
import { Profile } from './pages/Profile'
import { Bookings } from './pages/Bookings'
import { Chat } from './pages/Chat'
import { Navbar } from './components/Navbar'
import { AuthPage } from './pages/Auth'
import { Onboarding } from './pages/Onboarding'

function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/profile/:id" element={<Profile />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/chat/:bookingId" element={<Chat />} />
          <Route
            path="*"
            element={
              <div className="py-20 text-center">
                <h1 className="text-2xl font-semibold">Page not found</h1>
                <p className="mt-2 text-slate-600">Return to the home page.</p>
                <Link className="mt-6 inline-block rounded bg-indigo-600 px-4 py-2 text-white" to="/">
                  Go Home
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
    </div>
  )
}

export default App

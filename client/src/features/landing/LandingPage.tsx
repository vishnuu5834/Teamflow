import { Link } from 'react-router-dom'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

export function LandingPage() {
  const status = useAuthStore((state) => state.status)
  const navigate = useNavigate()
  useEffect(() => {
    if (status === 'authenticated') navigate('/dashboard', { replace: true })
  }, [status, navigate])
  return (
    <main className="min-h-screen bg-gradient-to-b from-indigo-50 to-white dark:from-slate-950 dark:to-slate-900">
      <nav className="mx-auto flex max-w-6xl items-center justify-between p-6">
        <strong className="text-xl">DevFlow</strong>
        <div className="flex gap-3">
          <Link className="rounded px-4 py-2" to="/login">Login</Link>
          <Link className="rounded bg-indigo-600 px-4 py-2 text-white" to="/register">Get started</Link>
        </div>
      </nav>
      <section className="mx-auto max-w-4xl px-6 py-24 text-center">
        <h1 className="text-5xl font-bold tracking-tight">Plan Smarter. Collaborate Better. Deliver Faster.</h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-300">A focused project management workspace for tasks, teams, deadlines, and delivery insights.</p>
        <Link className="mt-8 inline-block rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white" to="/register">Start planning</Link>
      </section>
      <section className="mx-auto grid max-w-5xl gap-6 px-6 pb-20 md:grid-cols-3">
        {['Plan projects', 'Collaborate in real time', 'Track delivery'].map((feature) => (
          <article key={feature} className="rounded-xl border bg-white p-6 shadow-sm dark:bg-slate-900">
            <h2 className="font-semibold">{feature}</h2>
          </article>
        ))}
      </section>
    </main>
  )
}

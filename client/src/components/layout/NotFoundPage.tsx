import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <section className="text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">404</p>
        <h1 className="mt-2 text-3xl font-bold">Page not found</h1>
        <p className="mt-2 text-slate-500">The page you requested does not exist.</p>
        <Link to="/dashboard" className="mt-6 inline-block rounded bg-indigo-600 px-4 py-2 text-white">Go to dashboard</Link>
      </section>
    </main>
  )
}

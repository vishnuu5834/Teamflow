import type { PropsWithChildren } from 'react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'

export function AppLayout({ children }: PropsWithChildren) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const user = useAuthStore((state) => state.user)
  const clearSession = useAuthStore((state) => state.clearSession)
  const location = useLocation()
  const unread = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: async () => (await api.get('/notifications/unread-count')).data.data.count as number,
  })
  const notifications = useQuery({
    queryKey: ['notifications', 'dropdown'],
    queryFn: async () => (await api.get('/notifications', { params: { limit: 5 } })).data.data as Array<{ _id: string; message: string; read: boolean }>,
  })

  useEffect(() => {
    const saved = localStorage.getItem('devflow-theme')
    const dark = saved === 'dark' || (saved !== 'light' && saved !== 'dark' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    document.documentElement.classList.toggle('dark', dark)
  }, [])

  const links = [
    ['/dashboard', 'Dashboard'],
    ['/projects', 'Projects'],
    ['/tasks/me', 'My Tasks'],
    ['/analytics', 'Analytics'],
    ['/notifications', 'Notifications'],
    ['/settings', 'Settings'],
  ]

  const logout = async () => {
    await api.post('/auth/logout').catch(() => undefined)
    clearSession()
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 border-r bg-white p-4 transition-transform dark:bg-slate-900 md:translate-x-0 ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Link to="/dashboard" className="block text-xl font-bold text-indigo-600">DevFlow</Link>
        <nav aria-label="Primary" className="mt-8 space-y-1">
          {links.map(([to, label]) => (
            <Link key={to} to={to} onClick={() => setMenuOpen(false)} className={`block rounded-lg px-3 py-2 ${location.pathname === to ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>{label}</Link>
          ))}
        </nav>
      </aside>
      <header className="sticky top-0 z-30 ml-0 border-b bg-white/95 px-4 py-3 backdrop-blur dark:bg-slate-900/95 md:ml-64">
        <div className="flex items-center justify-between">
          <button aria-label="Open navigation" className="rounded border px-3 py-2 md:hidden" onClick={() => setMenuOpen(true)}>Menu</button>
          <div className="ml-auto flex items-center gap-3">
            <button aria-label="Toggle theme" className="rounded border px-3 py-2" onClick={() => {
              const dark = document.documentElement.classList.toggle('dark')
              localStorage.setItem('devflow-theme', dark ? 'dark' : 'light')
            }}>Theme</button>
            <div className="relative">
              <button aria-label="Notifications" aria-expanded={notificationOpen} className="relative rounded border px-3 py-2" onClick={() => setNotificationOpen((value) => !value)}>
                Bell
                {(unread.data ?? 0) > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-red-600 px-1.5 text-xs text-white">{unread.data}</span>}
              </button>
              {notificationOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border bg-white p-3 shadow-xl dark:bg-slate-900">
                  <div className="mb-2 flex justify-between"><strong>Notifications</strong><Link to="/notifications" onClick={() => setNotificationOpen(false)}>View all</Link></div>
                  {notifications.data?.length ? notifications.data.map((item) => (
                    <p key={item._id} className={`border-t py-2 text-sm ${item.read ? 'text-slate-500' : 'font-medium'}`}>{item.message}</p>
                  )) : <p className="text-sm text-slate-500">No notifications</p>}
                </div>
              )}
            </div>
            <Link to="/profile" className="text-sm">{user?.name ?? 'Profile'}</Link>
            <button onClick={logout} className="rounded border px-3 py-2">Logout</button>
          </div>
        </div>
      </header>
      <main className="md:ml-64">{children}</main>
    </div>
  )
}

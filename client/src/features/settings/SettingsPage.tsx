import { useState } from 'react'
import { api } from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'

export function SettingsPage() {
  const user = useAuthStore((state) => state.user)
  const accessToken = useAuthStore((state) => state.accessToken)
  const setSession = useAuthStore((state) => state.setSession)
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(user?.theme ?? 'system')
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setSaving(true)
    try {
      const response = await api.patch('/users/me', { theme })
      if (accessToken) setSession(accessToken, response.data.data)
      const resolved = theme === 'system'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
        : theme
      document.documentElement.classList.toggle('dark', resolved === 'dark')
      localStorage.setItem('devflow-theme', theme)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-bold">Settings</h1>
      <div className="mt-6 space-y-6 rounded-xl border p-5">
        <div>
          <h2 className="font-semibold">Theme</h2>
          <div className="mt-3 flex gap-2">
            {(['light', 'dark', 'system'] as const).map((option) => (
              <button key={option} onClick={() => setTheme(option)} className={`rounded border px-3 py-2 capitalize ${theme === option ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30' : ''}`}>{option}</button>
            ))}
          </div>
        </div>
        <button disabled={saving} onClick={save} className="rounded bg-indigo-600 px-4 py-2 text-white">Save settings</button>
      </div>
    </section>
  )
}

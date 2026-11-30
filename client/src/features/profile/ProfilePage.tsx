import { useState, type ChangeEvent, type FormEvent } from 'react'
import { api } from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'

export function ProfilePage() {
  const { user, setSession, accessToken } = useAuthStore()
  const [name, setName] = useState(user?.name ?? '')
  const [jobTitle, setJobTitle] = useState(user?.jobTitle ?? '')
  const [bio, setBio] = useState(user?.bio ?? '')
  const [pending, setPending] = useState(false)

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault()
    setPending(true)
    try {
      const response = await api.patch('/users/me', { name, jobTitle, bio })
      if (accessToken) setSession(accessToken, response.data.data)
    } finally {
      setPending(false)
    }
  }

  const uploadAvatar = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const form = new FormData()
    form.append('avatar', file)
    const response = await api.post('/users/me/avatar', form, { headers: { 'Content-Type': 'multipart/form-data' } })
    if (accessToken && user) setSession(accessToken, { ...user, avatar: response.data.data.avatar })
  }

  return (
    <section className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-bold">Profile</h1>
      <form onSubmit={saveProfile} className="mt-6 space-y-4">
        <label className="block">Avatar
          {user?.avatar.url && <img src={user.avatar.url} alt="" className="mb-2 h-20 w-20 rounded-full object-cover" />}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadAvatar} />
        </label>
        <label className="block">Name<input className="mt-1 w-full rounded border p-2" value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label className="block">Job title<input className="mt-1 w-full rounded border p-2" value={jobTitle} onChange={(event) => setJobTitle(event.target.value)} /></label>
        <label className="block">Bio<textarea className="mt-1 w-full rounded border p-2" value={bio} onChange={(event) => setBio(event.target.value)} /></label>
        <button disabled={pending} className="rounded bg-indigo-600 px-4 py-2 text-white">Save profile</button>
      </form>
    </section>
  )
}

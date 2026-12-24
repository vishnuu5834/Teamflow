import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { api } from '@/lib/axios'

interface ProjectMember {
  _id: string
  name: string
  email: string
  avatar?: { url: string }
  role?: 'owner' | 'admin' | 'member'
}

interface PendingInvitation {
  _id: string
  email: string
  role: 'admin' | 'member'
  expiresAt: string
}

export function TeamPage() {
  const { id } = useParams()
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'admin' | 'member'>('member')
  const queryClient = useQueryClient()
  const project = useQuery({
    queryKey: ['project', id],
    queryFn: async () => (await api.get(`/projects/${id}`)).data.data as { members: Array<{ user: ProjectMember; role: 'owner' | 'admin' | 'member' }> },
  })
  const pending = useQuery({
    queryKey: ['invitations', id],
    queryFn: async () => (await api.get(`/projects/${id}/invitations`)).data.data as PendingInvitation[],
  })
  const invite = useMutation({
    mutationFn: () => api.post(`/projects/${id}/invitations`, { email, role }),
    onSuccess: () => { setEmail(''); queryClient.invalidateQueries({ queryKey: ['project', id] }); queryClient.invalidateQueries({ queryKey: ['invitations', id] }) },
  })
  const setRoleForMember = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: 'admin' | 'member' }) =>
      api.patch(`/projects/${id}/members/${userId}`, { role }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project', id] }),
  })
  const removeMember = useMutation({
    mutationFn: (userId: string) => api.delete(`/projects/${id}/members/${userId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project', id] }),
  })

  return (
    <section className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-bold">Team</h1>
      <form onSubmit={(event) => { event.preventDefault(); invite.mutate() }} className="mt-6 flex flex-wrap gap-2">
        <input required type="email" aria-label="Invite email" className="rounded border p-2" placeholder="name@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
        <select aria-label="Invitation role" className="rounded border p-2" value={role} onChange={(event) => setRole(event.target.value as 'admin' | 'member')}>
          <option value="member">Member</option>
          <option value="admin">Admin</option>
        </select>
        <button disabled={invite.isPending} className="rounded bg-indigo-600 px-4 py-2 text-white">Invite</button>
      </form>
      {project.isLoading && <p className="mt-6">Loading team...</p>}
      {project.isError && <p className="mt-6 text-red-600">Could not load team.</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {project.data?.members.map((entry) => (
          <article key={entry.user._id} className="flex items-center gap-3 rounded-xl border p-4">
            {entry.user.avatar?.url && <img src={entry.user.avatar.url} alt="" className="h-10 w-10 rounded-full" />}
            <div>
              <h2 className="font-semibold">{entry.user.name}</h2>
              <p className="text-sm text-slate-500">{entry.user.email}</p>
              <span className="mt-1 inline-block rounded-full bg-slate-100 px-2 py-1 text-xs capitalize dark:bg-slate-800">{entry.role}</span>
              {entry.role !== 'owner' && (
                <div className="mt-2 flex gap-2">
                  <select aria-label={`Role for ${entry.user.name}`} className="rounded border px-2 py-1 text-xs" value={entry.role} onChange={(event) => setRoleForMember.mutate({ userId: entry.user._id, role: event.target.value as 'admin' | 'member' })}>
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button onClick={() => removeMember.mutate(entry.user._id)} className="text-xs text-red-600">Remove</button>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
      <h2 className="mt-8 text-lg font-semibold">Pending invitations</h2>
      {pending.isLoading && <p className="mt-3">Loading invitations...</p>}
      {pending.data?.length === 0 && <p className="mt-3 text-slate-500">No pending invitations.</p>}
      <div className="mt-3 space-y-2">
        {pending.data?.map((invitation) => (
          <article key={invitation._id} className="flex justify-between rounded border p-3">
            <div><strong>{invitation.email}</strong><p className="text-sm capitalize text-slate-500">{invitation.role}</p></div>
            <time className="text-sm text-slate-500">Expires {new Date(invitation.expiresAt).toLocaleDateString()}</time>
          </article>
        ))}
      </div>
    </section>
  )
}

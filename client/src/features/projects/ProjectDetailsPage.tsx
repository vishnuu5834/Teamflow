import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { api } from '@/lib/axios'

interface ProjectDetails {
  _id: string
  name: string
  description: string
  status: 'active' | 'completed' | 'archived'
  key: string
  deadline?: string
  members: Array<{ user: { name: string }; role: string }>
}

export function ProjectDetailsPage() {
  const { id } = useParams()
  const [tab, setTab] = useState<'overview' | 'board' | 'team' | 'activity'>('overview')
  const project = useQuery({
    queryKey: ['project', id],
    queryFn: async () => (await api.get(`/projects/${id}`)).data.data as ProjectDetails,
  })
  const activity = useQuery({
    queryKey: ['activity', id],
    queryFn: async () => (await api.get(`/projects/${id}/activities`)).data.data as Array<{ _id: string; action: string; createdAt: string }>,
  })

  return (
    <section className="mx-auto max-w-6xl p-6">
      {project.isLoading && <p>Loading project...</p>}
      {project.isError && <p className="text-red-600">Could not load project.</p>}
      {project.data && (
        <>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="text-sm text-slate-500">{project.data.key}</p><h1 className="text-3xl font-bold">{project.data.name}</h1></div>
            <Link to={`/board/${project.data._id}`} className="rounded bg-indigo-600 px-4 py-2 text-white">Open board</Link>
          </div>
          <nav aria-label="Project sections" className="mt-6 flex gap-2 border-b">
            {(['overview', 'board', 'team', 'activity'] as const).map((item) => (
              <button key={item} onClick={() => setTab(item)} className={`px-4 py-3 capitalize ${tab === item ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500'}`}>{item}</button>
            ))}
          </nav>
          {tab === 'overview' && (
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <article className="rounded-xl border p-5 md:col-span-2"><h2 className="font-semibold">Description</h2><p className="mt-2 text-slate-600 dark:text-slate-300">{project.data.description || 'No description.'}</p></article>
              <article className="rounded-xl border p-5"><h2 className="font-semibold">Status</h2><p className="mt-2 capitalize">{project.data.status}</p></article>
              <article className="rounded-xl border p-5"><h2 className="font-semibold">Members</h2><p className="mt-2 text-2xl font-bold">{project.data.members.length}</p></article>
            </div>
          )}
          {tab === 'board' && <div className="mt-6"><Link to={`/board/${project.data._id}`} className="text-indigo-600 underline">Open Kanban board</Link></div>}
          {tab === 'team' && <div className="mt-6"><Link to={`/projects/${project.data._id}/team`} className="text-indigo-600 underline">Manage team</Link></div>}
          {tab === 'activity' && (
            <div className="mt-6 space-y-2">
              {activity.data?.map((item) => <article key={item._id} className="rounded border p-3 text-sm"><strong className="capitalize">{item.action.replaceAll('_', ' ')}</strong><time className="ml-2 text-slate-500">{new Date(item.createdAt).toLocaleString()}</time></article>)}
              {activity.data?.length === 0 && <p className="text-slate-500">No activity yet.</p>}
            </div>
          )}
        </>
      )}
    </section>
  )
}

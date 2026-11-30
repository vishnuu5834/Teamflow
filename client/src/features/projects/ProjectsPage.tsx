import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/axios'
import { Link } from 'react-router-dom'

interface Project {
  _id: string
  name: string
  description: string
  status: 'active' | 'completed' | 'archived'
  key: string
  color: string
}

export function ProjectsPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [name, setName] = useState('')
  const [key, setKey] = useState('')
  const queryClient = useQueryClient()

  const projects = useQuery({
    queryKey: ['projects', search, status],
    queryFn: async () => {
      const response = await api.get('/projects', { params: { search: search || undefined, status: status || undefined } })
      return response.data.data as Project[]
    },
  })

  const createProject = useMutation({
    mutationFn: () => api.post('/projects', { name, key, description: '' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      setShowCreate(false)
      setName('')
      setKey('')
    },
  })

  return (
    <section className="mx-auto max-w-6xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Projects</h1>
        <button onClick={() => setShowCreate(true)} className="rounded bg-indigo-600 px-4 py-2 text-white">Create project</button>
      </div>
      <div className="mt-6 flex gap-3">
        <input aria-label="Search projects" className="rounded border p-2" placeholder="Search" value={search} onChange={(event) => setSearch(event.target.value)} />
        <select aria-label="Project status" className="rounded border p-2" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="archived">Archived</option>
        </select>
      </div>
      {projects.isLoading && <p className="mt-6">Loading projects...</p>}
      {projects.isError && <p className="mt-6 text-red-600">Could not load projects.</p>}
      {projects.data?.length === 0 && <p className="mt-6 text-slate-500">No projects yet.</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.data?.map((project) => (
          <Link key={project._id} to={`/projects/${project._id}`} className="block rounded-xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full" style={{ background: project.color }} />
              <h2 className="font-semibold">{project.name}</h2>
            </div>
            <p className="mt-2 text-sm text-slate-500">{project.description || 'No description'}</p>
            <span className="mt-4 inline-block rounded-full bg-slate-100 px-2 py-1 text-xs dark:bg-slate-800">{project.status}</span>
          </Link>
        ))}
      </div>
      {showCreate && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={(event) => { event.preventDefault(); createProject.mutate() }} className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 dark:bg-slate-900">
            <h2 className="text-xl font-semibold">Create project</h2>
            <label className="block">Name<input required className="mt-1 w-full rounded border p-2" value={name} onChange={(event) => setName(event.target.value)} /></label>
            <label className="block">Key<input required className="mt-1 w-full rounded border p-2" value={key} onChange={(event) => setKey(event.target.value.toUpperCase())} /></label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowCreate(false)} className="rounded border px-4 py-2">Cancel</button>
              <button disabled={createProject.isPending} className="rounded bg-indigo-600 px-4 py-2 text-white">Create</button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/axios'

interface Task {
  _id: string
  title: string
  status: 'todo' | 'in_progress' | 'in_review' | 'done'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  dueDate?: string
  assignee?: { name: string } | null
  taskNumber: number
}

export function TasksPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [projectId, setProjectId] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [title, setTitle] = useState('')
  const queryClient = useQueryClient()

  const projects = useQuery({
    queryKey: ['projects'],
    queryFn: async () => (await api.get('/projects')).data.data as Array<{ _id: string; name: string; key: string }>,
  })

  const tasks = useQuery({
    queryKey: ['tasks', 'mine', status, priority, search],
    queryFn: async () => (await api.get('/tasks/mine', { params: { status: status || undefined, priority: priority || undefined, search: search || undefined } })).data.data as Task[],
  })

  const createTask = useMutation({
    mutationFn: () => api.post(`/projects/${projectId}/tasks`, { title, status: 'todo', priority: 'medium', tags: [] }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      setShowCreate(false)
      setTitle('')
    },
  })

  return (
    <section className="mx-auto max-w-6xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">My Tasks</h1>
        <button onClick={() => setShowCreate(true)} className="rounded bg-indigo-600 px-4 py-2 text-white">Create task</button>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <input aria-label="Search tasks" className="rounded border p-2" placeholder="Search tasks" value={search} onChange={(event) => setSearch(event.target.value)} />
        <select aria-label="Task status" className="rounded border p-2" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="todo">To do</option>
          <option value="in_progress">In progress</option>
          <option value="in_review">In review</option>
          <option value="done">Done</option>
        </select>
        <select aria-label="Task priority" className="rounded border p-2" value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
      </div>
      {tasks.isLoading && <p className="mt-6">Loading tasks...</p>}
      {tasks.isError && <p className="mt-6 text-red-600">Could not load tasks.</p>}
      {tasks.data?.length === 0 && <p className="mt-6 text-slate-500">No tasks match these filters.</p>}
      <div className="mt-6 space-y-3">
        {tasks.data?.map((task) => (
          <article key={task._id} className="flex items-center justify-between rounded-lg border bg-white p-4 shadow-sm dark:bg-slate-900">
            <div>
              <h2 className="font-semibold">{task.title}</h2>
              <p className="text-sm capitalize text-slate-500">{task.status.replace('_', ' ')} · {task.priority}</p>
            </div>
            {task.dueDate && <time className="text-sm text-slate-500">{new Date(task.dueDate).toLocaleDateString()}</time>}
          </article>
        ))}
      </div>
      {showCreate && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={(event) => { event.preventDefault(); createTask.mutate() }} className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 dark:bg-slate-900">
            <h2 className="text-xl font-semibold">Create task</h2>
            <label className="block">Project
              <select required className="mt-1 w-full rounded border p-2" value={projectId} onChange={(event) => setProjectId(event.target.value)}>
                <option value="">Select project</option>
                {projects.data?.map((project) => <option key={project._id} value={project._id}>{project.name} ({project.key})</option>)}
              </select>
            </label>
            <label className="block">Title<input required className="mt-1 w-full rounded border p-2" value={title} onChange={(event) => setTitle(event.target.value)} /></label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowCreate(false)} className="rounded border px-4 py-2">Cancel</button>
              <button disabled={createTask.isPending || !projectId} className="rounded bg-indigo-600 px-4 py-2 text-white">Create</button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}

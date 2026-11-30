import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '@/lib/axios'

interface SearchResult {
  projects: Array<{ _id: string; name: string; key: string }>
  tasks: Array<{ _id: string; title: string }>
}

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<SearchResult>({ projects: [], tasks: [] })
  const navigate = useNavigate()

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => {
    if (!open || query.trim().length < 2) {
      setResult({ projects: [], tasks: [] })
      return
    }
    const timeout = window.setTimeout(async () => {
      const response = await api.get('/search', { params: { q: query } })
      setResult(response.data.data as SearchResult)
    }, 250)
    return () => window.clearTimeout(timeout)
  }, [open, query])

  if (!open) return null
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-24" onMouseDown={() => setOpen(false)}>
      <div className="w-full max-w-xl rounded-xl bg-white p-4 shadow-2xl dark:bg-slate-900" onMouseDown={(event) => event.stopPropagation()}>
        <label className="sr-only" htmlFor="global-search">Search DevFlow</label>
        <input id="global-search" autoFocus className="w-full border-b p-3 text-lg outline-none dark:bg-slate-900" placeholder="Search projects and tasks..." value={query} onChange={(event) => setQuery(event.target.value)} />
        <div className="mt-3 max-h-80 overflow-auto">
          {result.projects.map((project) => (
            <button key={project._id} className="block w-full rounded p-3 text-left hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => { setOpen(false); navigate('/projects') }}>
              <span className="text-xs text-slate-500">Project · {project.key}</span>
              <span className="block font-medium">{project.name}</span>
            </button>
          ))}
          {result.tasks.map((task) => (
            <button key={task._id} className="block w-full rounded p-3 text-left hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => { setOpen(false); navigate('/tasks/me') }}>
              <span className="text-xs text-slate-500">Task</span>
              <span className="block font-medium">{task.title}</span>
            </button>
          ))}
          {query.length >= 2 && result.projects.length === 0 && result.tasks.length === 0 && <p className="p-3 text-slate-500">No results</p>}
        </div>
      </div>
    </div>
  )
}

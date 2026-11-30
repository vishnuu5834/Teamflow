import { useMemo, useState } from 'react'
import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, closestCorners, useDroppable, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { api } from '@/lib/axios'
import { CommentsSection } from '@/features/tasks/CommentsSection'

type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done'
interface BoardTask {
  _id: string
  title: string
  status: TaskStatus
  priority: 'low' | 'medium' | 'high' | 'urgent'
  dueDate?: string
  position: number
  assignee?: { name: string; avatar?: { url: string } } | null
}

const columns: Array<{ id: TaskStatus; title: string }> = [
  { id: 'todo', title: 'To Do' },
  { id: 'in_progress', title: 'In Progress' },
  { id: 'in_review', title: 'In Review' },
  { id: 'done', title: 'Done' },
]

function Card({ task, onOpen }: { task: BoardTask; onOpen: (taskId: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task._id })
  const overdue = task.dueDate && task.status !== 'done' && new Date(task.dueDate).getTime() < Date.now()
  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }}
      {...attributes}
      {...listeners}
      onClick={() => onOpen(task._id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') onOpen(task._id)
      }}
      className="cursor-grab rounded-lg border bg-white p-3 shadow-sm dark:bg-slate-900"
    >
      <h3 className="font-medium">{task.title}</h3>
      <div className="mt-3 flex items-center justify-between gap-2 text-xs">
        <span className="rounded bg-slate-100 px-2 py-1 capitalize dark:bg-slate-800">{task.priority}</span>
        {task.dueDate && <time className={overdue ? 'font-semibold text-red-600' : 'text-slate-500'}>{new Date(task.dueDate).toLocaleDateString()}</time>}
      </div>
    </article>
  )
}

function Column({ column, tasks, children }: { column: { id: TaskStatus; title: string }; tasks: BoardTask[]; children: React.ReactNode }) {
  const { setNodeRef } = useDroppable({ id: column.id })
  return (
    <section ref={setNodeRef} className="min-h-64 rounded-xl bg-slate-100 p-3 dark:bg-slate-900">
      <header className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold">{column.title}</h2>
        <span className="rounded-full bg-white px-2 py-1 text-xs dark:bg-slate-800">{tasks.length}</span>
      </header>
      {children}
    </section>
  )
}

export function KanbanPage() {
  const { projectId } = useParams()
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('')
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const queryClient = useQueryClient()
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const tasks = useQuery({
    queryKey: ['tasks', 'board', projectId, search, priority],
    queryFn: async () => (await api.get(`/projects/${projectId}/tasks`, { params: { search: search || undefined, priority: priority || undefined } })).data.data as BoardTask[],
  })
  const taskDetails = useQuery({
    queryKey: ['task', selectedTaskId],
    queryFn: async () => (await api.get(`/tasks/${selectedTaskId}`)).data.data as BoardTask & {
      description: string
    },
    enabled: Boolean(selectedTaskId),
  })
  const updateDetails = useMutation({
    mutationFn: (input: Partial<BoardTask>) => api.patch(`/tasks/${selectedTaskId}`, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task', selectedTaskId] })
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })

  const moveTask = useMutation({
    mutationFn: ({ id, status, position }: { id: string; status: TaskStatus; position: number }) =>
      api.patch(`/tasks/${id}/move`, { status, position }),
    onMutate: async ({ id, status, position }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks', 'board', projectId] })
      const previous = queryClient.getQueriesData<BoardTask[]>({ queryKey: ['tasks', 'board', projectId] })
      queryClient.setQueriesData<BoardTask[]>({ queryKey: ['tasks', 'board', projectId] }, (items) =>
        items?.map((task) => task._id === id ? { ...task, status, position } : task),
      )
      return { previous }
    },
    onError: (_error, _variables, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data))
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['tasks', 'board', projectId] }),
  })

  const grouped = useMemo(() => {
    const result: Record<TaskStatus, BoardTask[]> = { todo: [], in_progress: [], in_review: [], done: [] }
    tasks.data?.forEach((task) => result[task.status].push(task))
    for (const column of columns) result[column.id].sort((a, b) => a.position - b.position)
    return result
  }, [tasks.data])

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over) return
    const task = tasks.data?.find((item) => item._id === active.id)
    if (!task) return
    const overTask = tasks.data?.find((item) => item._id === over.id)
    const targetStatus = overTask?.status ?? (columns.find((column) => column.id === over.id)?.id)
    if (!targetStatus) return
    const targetTasks = grouped[targetStatus].filter((item) => item._id !== active.id)
    const overIndex = overTask ? targetTasks.findIndex((item) => item._id === over.id) : targetTasks.length
    moveTask.mutate({ id: task._id, status: targetStatus, position: overIndex < 0 ? targetTasks.length : overIndex })
  }

  return (
    <section className="min-h-screen p-4 md:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Board</h1>
        <div className="flex gap-2">
          <input aria-label="Search board" className="rounded border p-2" placeholder="Search" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select aria-label="Filter priority" className="rounded border p-2" value={priority} onChange={(event) => setPriority(event.target.value)}>
            <option value="">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
      </div>
      {tasks.isLoading && <p>Loading board...</p>}
      {tasks.isError && <p className="text-red-600">Could not load the board.</p>}
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {columns.map((column) => (
            <Column key={column.id} column={column} tasks={grouped[column.id]}>
              <SortableContext items={grouped[column.id].map((task) => task._id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-3">
                  {grouped[column.id].map((task) => <Card key={task._id} task={task} onOpen={setSelectedTaskId} />)}
                  {grouped[column.id].length === 0 && (
                    <div className="rounded-lg border border-dashed p-4 text-center text-sm text-slate-500">Drop tasks here</div>
                  )}
                </div>
              </SortableContext>
            </Column>
          ))}
        </div>
      </DndContext>
      {selectedTaskId && (
        <aside role="dialog" aria-modal="true" className="fixed bottom-0 right-0 top-0 z-40 w-full max-w-lg overflow-y-auto border-l bg-white p-6 shadow-2xl dark:bg-slate-950">
          <div className="flex justify-between">
            <h2 className="text-xl font-semibold">Task details</h2>
            <button aria-label="Close task details" onClick={() => setSelectedTaskId(null)}>Close</button>
          </div>
          {taskDetails.data && (
            <div className="mt-5 space-y-4">
              <label className="block text-sm font-medium">Title
                <input className="mt-1 w-full rounded border p-2" defaultValue={taskDetails.data.title} onBlur={(event) => updateDetails.mutate({ title: event.target.value })} />
              </label>
              <label className="block text-sm font-medium">Status
                <select className="mt-1 w-full rounded border p-2" value={taskDetails.data.status} onChange={(event) => updateDetails.mutate({ status: event.target.value as TaskStatus })}>
                  {columns.map((column) => <option key={column.id} value={column.id}>{column.title}</option>)}
                </select>
              </label>
              <label className="block text-sm font-medium">Priority
                <select className="mt-1 w-full rounded border p-2" value={taskDetails.data.priority} onChange={(event) => updateDetails.mutate({ priority: event.target.value as BoardTask['priority'] })}>
                  <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option>
                </select>
              </label>
              <button onClick={async () => { await api.delete(`/tasks/${selectedTaskId}`); setSelectedTaskId(null); queryClient.invalidateQueries({ queryKey: ['tasks'] }) }} className="rounded border border-red-300 px-3 py-2 text-sm text-red-600">Delete task</button>
            </div>
          )}
          <CommentsSection taskId={selectedTaskId} />
        </aside>
      )}
    </section>
  )
}

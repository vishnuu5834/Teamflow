import { useQuery } from '@tanstack/react-query'
import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { api } from '@/lib/axios'

interface Overview {
  projects: { total: number; active: number; completed: number }
  tasksByStatus: Array<{ _id: string; count: number }>
  tasksByPriority: Array<{ _id: string; count: number }>
  assignedPending: number
  overdue: number
  recentActivity: Array<{ _id: string; action: string; createdAt: string }>
  upcomingDeadlines: Array<{ _id: string; title: string; dueDate: string }>
}

export function DashboardPage() {
  const overview = useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: async () => (await api.get('/analytics/overview')).data.data as Overview,
  })
  const data = overview.data?.tasksByStatus.map((item) => ({ name: item._id.replace('_', ' '), value: item.count })) ?? []

  return (
    <section className="mx-auto max-w-6xl p-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      {overview.isLoading && <p className="mt-6">Loading dashboard...</p>}
      {overview.isError && <p className="mt-6 text-red-600">Could not load dashboard data.</p>}
      {overview.data && (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Projects', overview.data.projects.total],
              ['Active projects', overview.data.projects.active],
              ['Assigned pending', overview.data.assignedPending],
              ['Overdue tasks', overview.data.overdue],
            ].map(([label, value]) => (
              <article key={String(label)} className="rounded-xl border bg-white p-5 shadow-sm dark:bg-slate-900">
                <p className="text-sm text-slate-500">{label}</p>
                <p className="mt-2 text-3xl font-bold">{value}</p>
              </article>
            ))}
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <article className="rounded-xl border p-5">
              <h2 className="font-semibold">Task completion</h2>
              {data.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} fill="#6366f1" />
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : <p className="mt-10 text-center text-slate-500">No task data</p>}
            </article>
            <article className="rounded-xl border p-5">
              <h2 className="font-semibold">Upcoming deadlines</h2>
              {overview.data.upcomingDeadlines.length === 0 && <p className="mt-4 text-slate-500">No deadlines in the next 7 days.</p>}
              <div className="mt-3 space-y-2">
                {overview.data.upcomingDeadlines.map((task) => (
                  <div key={task._id} className="flex justify-between border-b py-2 text-sm">
                    <span>{task.title}</span>
                    <time className="text-slate-500">{new Date(task.dueDate).toLocaleDateString()}</time>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </>
      )}
    </section>
  )
}

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Bar, BarChart, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '@/lib/axios'

interface ProjectAnalytics {
  completion: { percentage: number; total: number; done: number }
  tasksByStatus: Array<{ _id: string; count: number }>
  tasksByPriority: Array<{ _id: string; count: number }>
  completed: number
  pending: number
  overdue: number
  memberDistribution: Array<{ name: string; count: number }>
  weeklyActivity: Array<{ week: string; count: number }>
}

export function AnalyticsPage() {
  const [projectId, setProjectId] = useState('')
  const projects = useQuery({
    queryKey: ['projects'],
    queryFn: async () => (await api.get('/projects')).data.data as Array<{ _id: string; name: string }>,
  })
  const analytics = useQuery({
    queryKey: ['analytics', 'project', projectId],
    queryFn: async () => (await api.get(`/analytics/projects/${projectId}`)).data.data as ProjectAnalytics,
    enabled: Boolean(projectId),
  })

  const statusData = analytics.data?.tasksByStatus.map((item) => ({ name: item._id.replace('_', ' '), value: item.count })) ?? []
  const priorityData = analytics.data?.tasksByPriority.map((item) => ({ name: item._id, value: item.count })) ?? []

  return (
    <section className="mx-auto max-w-6xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <select aria-label="Project" className="rounded border p-2" value={projectId} onChange={(event) => setProjectId(event.target.value)}>
          <option value="">Select project</option>
          {projects.data?.map((project) => <option key={project._id} value={project._id}>{project.name}</option>)}
        </select>
      </div>
      {!projectId && <p className="mt-6 text-slate-500">Select a project to view analytics.</p>}
      {analytics.isLoading && <p className="mt-6">Loading analytics...</p>}
      {analytics.isError && <p className="mt-6 text-red-600">Could not load analytics.</p>}
      {analytics.data && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <article className="rounded-xl border p-5">
            <h2 className="font-semibold">Completion: {analytics.data.completion.percentage.toFixed(1)}%</h2>
            <p className="mt-2 text-sm text-slate-500">{analytics.data.completed} completed · {analytics.data.pending} pending · {analytics.data.overdue} overdue</p>
          </article>
          <article className="rounded-xl border p-5">
            <h2 className="font-semibold">Tasks by priority</h2>
            <div className="h-64"><ResponsiveContainer><BarChart data={priorityData}><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="value" fill="#6366f1" /></BarChart></ResponsiveContainer></div>
          </article>
          <article className="rounded-xl border p-5">
            <h2 className="font-semibold">Tasks by status</h2>
            {statusData.length > 0 ? <div className="h-64"><ResponsiveContainer><PieChart><Pie data={statusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} fill="#6366f1" /><Tooltip /></PieChart></ResponsiveContainer></div> : <p className="mt-6 text-slate-500">No data</p>}
          </article>
          <article className="rounded-xl border p-5">
            <h2 className="font-semibold">Team distribution</h2>
            <div className="h-64"><ResponsiveContainer><BarChart data={analytics.data.memberDistribution} layout="vertical"><XAxis type="number" /><YAxis type="category" dataKey="name" width={80} /><Tooltip /><Bar dataKey="count" fill="#14b8a6" /></BarChart></ResponsiveContainer></div>
          </article>
          <article className="rounded-xl border p-5 lg:col-span-2">
            <h2 className="font-semibold">Weekly activity</h2>
            <div className="h-64"><ResponsiveContainer><LineChart data={analytics.data.weeklyActivity}><XAxis dataKey="week" /><YAxis /><Tooltip /><Line type="monotone" dataKey="count" stroke="#6366f1" /></LineChart></ResponsiveContainer></div>
          </article>
        </div>
      )}
    </section>
  )
}

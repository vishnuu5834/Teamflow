import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/axios'

interface NotificationItem {
  _id: string
  message: string
  read: boolean
  createdAt: string
}

export function NotificationsPage() {
  const queryClient = useQueryClient()
  const notifications = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => (await api.get('/notifications')).data.data as NotificationItem[],
  })
  const markAllRead = async () => {
    await api.patch('/notifications/read-all')
    queryClient.invalidateQueries({ queryKey: ['notifications'] })
  }

  return (
    <section className="mx-auto max-w-3xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <button onClick={markAllRead} className="rounded border px-3 py-2">Mark all read</button>
      </div>
      {notifications.isLoading && <p className="mt-6">Loading notifications...</p>}
      {notifications.isError && <p className="mt-6 text-red-600">Could not load notifications.</p>}
      {notifications.data?.length === 0 && <p className="mt-6 text-slate-500">No notifications.</p>}
      <div className="mt-6 space-y-2">
        {notifications.data?.map((notification) => (
          <article key={notification._id} className={`rounded-lg border p-4 ${notification.read ? 'opacity-70' : 'border-indigo-300 bg-indigo-50 dark:bg-indigo-950/30'}`}>
            <p>{notification.message}</p>
            <time className="mt-1 block text-xs text-slate-500">{new Date(notification.createdAt).toLocaleString()}</time>
          </article>
        ))}
      </div>
    </section>
  )
}

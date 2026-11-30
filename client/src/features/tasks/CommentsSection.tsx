import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'

interface Comment {
  _id: string
  body: string
  author: { _id: string; name: string }
  createdAt: string
  editedAt?: string | null
}

interface Attachment {
  _id: string
  name: string
  url: string
  mimeType: string
  size: number
}

export function CommentsSection({ taskId }: { taskId: string }) {
  const [body, setBody] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingBody, setEditingBody] = useState('')
  const currentUser = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()
  const comments = useQuery({
    queryKey: ['comments', taskId],
    queryFn: async () => (await api.get(`/tasks/${taskId}/comments`)).data.data as Comment[],
  })
  const addComment = useMutation({
    mutationFn: () => api.post(`/tasks/${taskId}/comments`, { body }),
    onSuccess: () => {
      setBody('')
      queryClient.invalidateQueries({ queryKey: ['comments', taskId] })
    },
  })
  const updateComment = useMutation({
    mutationFn: ({ id, body }: { id: string; body: string }) => api.patch(`/comments/${id}`, { body }),
    onSuccess: () => {
      setEditingId(null)
      setEditingBody('')
      queryClient.invalidateQueries({ queryKey: ['comments', taskId] })
    },
  })
  const deleteComment = useMutation({
    mutationFn: (id: string) => api.delete(`/comments/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['comments', taskId] }),
  })
  const task = useQuery({
    queryKey: ['task', taskId],
    queryFn: async () => (await api.get(`/tasks/${taskId}`)).data.data as { attachments: Attachment[] },
  })
  const uploadAttachment = useMutation({
    mutationFn: (file: File) => {
      const form = new FormData()
      form.append('attachment', file)
      return api.post(`/tasks/${taskId}/attachments`, form, { headers: { 'Content-Type': 'multipart/form-data' } })
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['task', taskId] }),
  })
  const deleteAttachment = useMutation({
    mutationFn: (attachmentId: string) => api.delete(`/tasks/${taskId}/attachments/${attachmentId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['task', taskId] }),
  })

  return (
    <section className="mt-6">
      <h2 className="text-lg font-semibold">Attachments</h2>
      <label className="mt-3 block text-sm">
        Upload attachment
        <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf,text/plain,application/zip" className="mt-2 block" onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) uploadAttachment.mutate(file)
        }} />
      </label>
      <div className="mt-3 space-y-2">
        {task.data?.attachments.map((attachment) => (
          <article key={attachment._id} className="flex items-center justify-between rounded border p-3 text-sm">
            <a href={attachment.url} target="_blank" rel="noreferrer" className="text-indigo-600 underline">{attachment.name}</a>
            <button onClick={() => deleteAttachment.mutate(attachment._id)} className="text-red-600">Delete</button>
          </article>
        ))}
      </div>
      <h2 className="text-lg font-semibold">Comments</h2>
      {comments.isLoading && <p className="mt-3 text-sm">Loading comments...</p>}
      {comments.isError && <p className="mt-3 text-sm text-red-600">Could not load comments.</p>}
      <div className="mt-3 space-y-3">
        {comments.data?.map((comment) => (
          <article key={comment._id} className="rounded-lg border p-3">
            <div className="flex justify-between gap-2">
              <strong>{comment.author.name}</strong>
              <time className="text-xs text-slate-500">
                {new Date(comment.createdAt).toLocaleString()}
                {comment.editedAt ? ' · edited' : ''}
              </time>
            </div>
            {editingId === comment._id ? (
              <div className="mt-2 space-y-2">
                <textarea className="w-full rounded border p-2" value={editingBody} onChange={(event) => setEditingBody(event.target.value)} />
                <button className="mr-2 rounded bg-indigo-600 px-3 py-1 text-sm text-white" onClick={() => updateComment.mutate({ id: comment._id, body: editingBody })}>Save</button>
                <button className="rounded border px-3 py-1 text-sm" onClick={() => setEditingId(null)}>Cancel</button>
              </div>
            ) : (
              <p className="mt-2 whitespace-pre-wrap">{comment.body}</p>
            )}
            {comment.author._id === currentUser?.id && editingId !== comment._id && (
              <div className="mt-2 flex gap-3 text-sm">
                <button onClick={() => { setEditingId(comment._id); setEditingBody(comment.body) }} className="text-indigo-600">Edit</button>
                <button onClick={() => deleteComment.mutate(comment._id)} className="text-red-600">Delete</button>
              </div>
            )}
          </article>
        ))}
      </div>
      <form onSubmit={(event) => { event.preventDefault(); addComment.mutate() }} className="mt-4 space-y-2">
        <label className="sr-only" htmlFor="comment">Comment</label>
        <textarea id="comment" required maxLength={5000} className="w-full rounded border p-3" value={body} onChange={(event) => setBody(event.target.value)} />
        <button disabled={addComment.isPending || !body.trim()} className="rounded bg-indigo-600 px-4 py-2 text-white">Add comment</button>
      </form>
    </section>
  )
}

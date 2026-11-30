import { z } from 'zod'

export const commentSchema = z.object({
  params: z.object({ id: z.string() }),
  body: z.object({ body: z.string().trim().min(1).max(5000) }),
})

export const listCommentSchema = z.object({
  params: z.object({ id: z.string() }),
})

export const updateCommentSchema = z.object({
  params: z.object({ id: z.string() }),
  body: z.object({ body: z.string().trim().min(1).max(5000) }),
})

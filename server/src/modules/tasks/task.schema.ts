import { z } from 'zod'

export const createTaskSchema = z.object({
  params: z.object({ id: z.string() }),
  body: z.object({
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(10000).optional().default(''),
    assignee: z.string().regex(/^[a-f\d]{24}$/i).nullable().optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional().default('medium'),
    status: z.enum(['todo', 'in_progress', 'in_review', 'done']).optional().default('todo'),
    dueDate: z.coerce.date().nullable().optional(),
    tags: z.array(z.string().trim().min(1).max(30)).max(20).optional().default([]),
  }),
})

export const updateTaskSchema = z.object({
  params: z.object({ id: z.string() }),
  body: z.object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(10000).optional(),
    assignee: z.string().regex(/^[a-f\d]{24}$/i).nullable().optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    status: z.enum(['todo', 'in_progress', 'in_review', 'done']).optional(),
    dueDate: z.coerce.date().nullable().optional(),
    tags: z.array(z.string().trim().min(1).max(30)).max(20).optional(),
  }).refine((body) => Object.keys(body).length > 0),
})

export const listTasksSchema = z.object({
  params: z.object({ id: z.string() }),
  query: z.object({
    status: z.enum(['todo', 'in_progress', 'in_review', 'done']).optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    assignee: z.string().optional(),
    search: z.string().trim().optional(),
    sort: z.enum(['dueDate', '-dueDate', 'position', '-position']).optional().default('position'),
  }),
})

export const moveTaskSchema = z.object({
  params: z.object({ id: z.string() }),
  body: z.object({
    status: z.enum(['todo', 'in_progress', 'in_review', 'done']),
    position: z.number().int().nonnegative(),
  }),
})

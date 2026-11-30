import { z } from 'zod'

export const createProjectSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(120),
    description: z.string().trim().max(2000).optional().default(''),
    status: z.enum(['active', 'completed', 'archived']).optional().default('active'),
    startDate: z.coerce.date().optional(),
    deadline: z.coerce.date().optional(),
    color: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
    key: z.string().trim().min(2).max(10).regex(/^[A-Za-z]+$/).transform((key) => key.toUpperCase()),
  }),
})

export const updateProjectSchema = z.object({
  params: z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) }),
  body: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    description: z.string().trim().max(2000).optional(),
    status: z.enum(['active', 'completed', 'archived']).optional(),
    startDate: z.coerce.date().nullable().optional(),
    deadline: z.coerce.date().nullable().optional(),
    color: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
  }).refine((body) => Object.keys(body).length > 0),
})

export const listProjectsSchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),
    status: z.enum(['active', 'completed', 'archived']).optional(),
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(20),
    sort: z.enum(['name', '-name', 'deadline', '-deadline', 'createdAt', '-createdAt']).optional().default('-createdAt'),
  }),
})

export const memberRoleSchema = z.object({
  params: z.object({ id: z.string(), userId: z.string() }),
  body: z.object({ role: z.enum(['admin', 'member']) }),
})

export const invitationSchema = z.object({
  params: z.object({ id: z.string() }),
  body: z.object({
    email: z.string().trim().email().transform((email) => email.toLowerCase()),
    role: z.enum(['admin', 'member']).default('member'),
  }),
})

export const transferOwnershipSchema = z.object({
  params: z.object({ id: z.string() }),
  body: z.object({ userId: z.string().regex(/^[a-f\d]{24}$/i) }),
})

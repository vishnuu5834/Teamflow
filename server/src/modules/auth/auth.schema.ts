import { z } from 'zod'

export const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[a-z]/, 'Password must include a lowercase letter')
  .regex(/[A-Z]/, 'Password must include an uppercase letter')
  .regex(/[0-9]/, 'Password must include a number')

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().transform((email) => email.toLowerCase()),
    password: passwordSchema,
  }),
})

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email().transform((email) => email.toLowerCase()),
    password: z.string().min(1),
  }),
})

export const forgotPasswordSchema = z.object({
  body: z.object({ email: z.string().trim().email().transform((email) => email.toLowerCase()) }),
})

export const resetPasswordSchema = z.object({
  params: z.object({ token: z.string().min(1) }),
  body: z.object({ password: passwordSchema }),
})

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80).optional(),
    jobTitle: z.string().trim().max(100).optional(),
    bio: z.string().trim().max(500).optional(),
    theme: z.enum(['light', 'dark', 'system']).optional(),
    notificationPreferences: z.object({
      taskAssignments: z.boolean(),
      taskComments: z.boolean(),
      projectInvitations: z.boolean(),
      deadlineReminders: z.boolean(),
    }).optional(),
  }).refine((body) => Object.keys(body).length > 0, 'At least one field is required'),
})

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1),
    newPassword: passwordSchema,
  }),
})

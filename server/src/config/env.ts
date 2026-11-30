import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z.string().min(1).default('mongodb://127.0.0.1:27017/devflow'),
  CORS_ORIGIN: z.string().default('http://localhost:5173,http://127.0.0.1:5173'),
  JWT_ACCESS_SECRET: z.string().min(32).default('devflow-development-access-secret-change-me'),
  JWT_REFRESH_SECRET: z.string().min(32).default('devflow-development-refresh-secret-change-me'),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  PASSWORD_RESET_URL: z.string().default('http://localhost:5173/reset-password'),
})

const parsedEnv = envSchema.parse(process.env)

export const env =
  parsedEnv.NODE_ENV === 'production'
    ? envSchema
        .extend({
          JWT_ACCESS_SECRET: z.string().min(32),
          JWT_REFRESH_SECRET: z.string().min(32),
          MONGODB_URI: z.string().url().or(z.string().startsWith('mongodb://')).or(z.string().startsWith('mongodb+srv://')),
        })
        .parse(process.env)
    : parsedEnv

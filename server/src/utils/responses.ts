import type { Response } from 'express'

interface ApiMeta {
  page: number
  limit: number
  total: number
}

export function success<T>(res: Response, statusCode: number, data: T, message?: string, meta?: ApiMeta) {
  return res.status(statusCode).json({ success: true, data, message, meta })
}

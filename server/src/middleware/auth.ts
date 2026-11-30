import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { AppError } from '../utils/AppError.js'

export interface AuthenticatedRequest extends Request {
  userId: string
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const authorization = req.headers.authorization
  if (!authorization?.startsWith('Bearer ')) {
    throw new AppError(401, 'UNAUTHENTICATED', 'Authentication required')
  }
  try {
    const payload = jwt.verify(authorization.slice(7), env.JWT_ACCESS_SECRET) as jwt.JwtPayload
    if (!payload.sub) throw new Error('Missing subject')
    ;(req as AuthenticatedRequest).userId = payload.sub
    next()
  } catch {
    next(new AppError(401, 'INVALID_ACCESS_TOKEN', 'Access token is invalid or expired'))
  }
}

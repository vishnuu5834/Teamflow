import type { Request, Response } from 'express'
import type { AuthenticatedRequest } from '../../middleware/auth.js'
import { success } from '../../utils/responses.js'
import * as service from './auth.service.js'

function setRefreshCookie(res: Response, token: string) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/api/v1/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}

export async function register(req: Request, res: Response) {
  const result = await service.register(req.body)
  setRefreshCookie(res, result.refreshToken)
  success(res, 201, { accessToken: result.accessToken, user: result.user }, 'Account created')
}

export async function login(req: Request, res: Response) {
  const result = await service.login(req.body)
  setRefreshCookie(res, result.refreshToken)
  success(res, 200, { accessToken: result.accessToken, user: result.user })
}

export async function refresh(req: Request, res: Response) {
  const refreshToken = req.cookies?.refreshToken
  if (typeof refreshToken !== 'string') {
    res.clearCookie('refreshToken', { path: '/api/v1/auth' })
    res.status(204).end()
    return
  }
  const result = await service.refresh(refreshToken)
  setRefreshCookie(res, result.refreshToken)
  success(res, 200, { accessToken: result.accessToken, user: result.user })
}

export async function logout(req: Request, res: Response) {
  await service.logout((req as AuthenticatedRequest).userId)
  res.clearCookie('refreshToken', { path: '/api/v1/auth' })
  success(res, 200, null, 'Logged out')
}

export async function me(req: Request, res: Response) {
  success(res, 200, await service.getMe((req as AuthenticatedRequest).userId))
}

export async function forgotPassword(req: Request, res: Response) {
  success(res, 200, await service.forgotPassword(req.body.email))
}

export async function resetPassword(req: Request, res: Response) {
  const token = typeof req.params.token === 'string' ? req.params.token : ''
  success(res, 200, await service.resetPassword(token, req.body.password))
}

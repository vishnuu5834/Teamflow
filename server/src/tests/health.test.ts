import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { app } from '../app.js'

describe('GET /', () => {
  it('identifies the API and points to its health endpoint', async () => {
    const response = await request(app).get('/')
    expect(response.status).toBe(200)
    expect(response.body.data).toMatchObject({
      name: 'DevFlow API',
      status: 'running',
      health: '/api/v1/health',
    })
  })
})

describe('GET /api/v1/health', () => {
  it('returns a successful health response', async () => {
    const response = await request(app).get('/api/v1/health')

    expect(response.status).toBe(200)
    expect(response.body).toMatchObject({
      success: true,
      data: { status: 'ok' },
    })
  })
})

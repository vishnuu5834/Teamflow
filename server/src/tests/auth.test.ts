import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { app } from '../app.js'
import { User } from '../models/User.js'

let mongo: MongoMemoryServer

beforeAll(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
})

beforeEach(async () => {
  await User.deleteMany({})
})

afterAll(async () => {
  await mongoose.disconnect()
  await mongo.stop()
})

describe('Authentication', () => {
  it('returns an empty session response when no refresh cookie is present', async () => {
    const response = await request(app).post('/api/v1/auth/refresh').send({})
    expect(response.status).toBe(204)
  })

  it('registers a user and returns an access token', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({
      name: 'Test User',
      email: 'test@example.com',
      password: 'StrongPass1',
    })

    expect(response.status).toBe(201)
    expect(response.body.success).toBe(true)
    expect(response.body.data.accessToken).toBeTruthy()
    const cookies = response.headers['set-cookie'] as string[] | undefined
    expect(cookies?.[0]).toContain('refreshToken=')
  })

  it('rejects duplicate email registration', async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Test User',
      email: 'test@example.com',
      password: 'StrongPass1',
    })
    const response = await request(app).post('/api/v1/auth/register').send({
      name: 'Another User',
      email: 'test@example.com',
      password: 'StrongPass2',
    })

    expect(response.status).toBe(409)
    expect(response.body.error.code).toBe('EMAIL_IN_USE')
  })

  it('rejects invalid login credentials', async () => {
    const response = await request(app).post('/api/v1/auth/login').send({
      email: 'missing@example.com',
      password: 'WrongPass1',
    })

    expect(response.status).toBe(401)
    expect(response.body.error.code).toBe('INVALID_CREDENTIALS')
  })

  it('validates password complexity', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({
      name: 'Test User',
      email: 'test@example.com',
      password: 'weak',
    })

    expect(response.status).toBe(400)
    expect(response.body.error.code).toBe('VALIDATION_ERROR')
  })
})

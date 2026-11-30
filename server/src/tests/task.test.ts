import bcrypt from 'bcrypt'
import { MongoMemoryServer } from 'mongodb-memory-server'
import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { app } from '../app.js'
import { Project } from '../models/Project.js'
import { Task } from '../models/Task.js'
import { User } from '../models/User.js'

let mongo: MongoMemoryServer

beforeAll(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
})

beforeEach(async () => {
  await Promise.all([Task.deleteMany({}), Project.deleteMany({}), User.deleteMany({})])
})

afterAll(async () => {
  await mongoose.disconnect()
  await mongo.stop()
})

async function createSession() {
  const passwordHash = await bcrypt.hash('StrongPass1', 12)
  const user = await User.create({ name: 'Owner', email: 'owner@example.com', passwordHash })
  const login = await request(app).post('/api/v1/auth/login').send({
    email: 'owner@example.com',
    password: 'StrongPass1',
  })
  return { user, accessToken: login.body.data.accessToken as string }
}

describe('Tasks', () => {
  it('creates and filters tasks', async () => {
    const session = await createSession()
    const project = await Project.create({
      name: 'DevFlow',
      key: 'DEV',
      owner: session.user._id,
      members: [{ user: session.user._id, role: 'owner', joinedAt: new Date() }],
    })

    const createResponse = await request(app)
      .post(`/api/v1/projects/${project.id}/tasks`)
      .set('Authorization', `Bearer ${session.accessToken}`)
      .send({ title: 'Build dashboard', priority: 'high', status: 'todo', tags: ['frontend'] })

    expect(createResponse.status).toBe(201)
    expect(createResponse.body.data.taskNumber).toBe(1)

    const filtered = await request(app)
      .get(`/api/v1/projects/${project.id}/tasks?priority=high`)
      .set('Authorization', `Bearer ${session.accessToken}`)

    expect(filtered.status).toBe(200)
    expect(filtered.body.data).toHaveLength(1)
  })

  it('rejects an assignee who is not a project member', async () => {
    const session = await createSession()
    const outsider = await User.create({
      name: 'Outsider',
      email: 'outsider@example.com',
      passwordHash: await bcrypt.hash('StrongPass1', 12),
    })
    const project = await Project.create({
      name: 'DevFlow',
      key: 'DEV',
      owner: session.user._id,
      members: [{ user: session.user._id, role: 'owner', joinedAt: new Date() }],
    })

    const response = await request(app)
      .post(`/api/v1/projects/${project.id}/tasks`)
      .set('Authorization', `Bearer ${session.accessToken}`)
      .send({ title: 'Invalid assignment', assignee: outsider.id, tags: [] })

    expect(response.status).toBe(400)
    expect(response.body.error.code).toBe('INVALID_ASSIGNEE')
  })

  it('rejects validation for an empty task title', async () => {
    const session = await createSession()
    const project = await Project.create({
      name: 'DevFlow',
      key: 'DEV',
      owner: session.user._id,
      members: [{ user: session.user._id, role: 'owner', joinedAt: new Date() }],
    })

    const response = await request(app)
      .post(`/api/v1/projects/${project.id}/tasks`)
      .set('Authorization', `Bearer ${session.accessToken}`)
      .send({ title: ' ', tags: [] })

    expect(response.status).toBe(400)
    expect(response.body.error.code).toBe('VALIDATION_ERROR')
  })

  it('moves a task and updates its status and ordering', async () => {
    const session = await createSession()
    const project = await Project.create({
      name: 'DevFlow',
      key: 'DEV',
      owner: session.user._id,
      members: [{ user: session.user._id, role: 'owner', joinedAt: new Date() }],
    })
    const task = await Task.create({
      title: 'Move me',
      project: project._id,
      reporter: session.user._id,
      taskNumber: 1,
      status: 'todo',
      position: 65536,
    })

    const response = await request(app)
      .patch(`/api/v1/tasks/${task.id}/move`)
      .set('Authorization', `Bearer ${session.accessToken}`)
      .send({ status: 'done', position: 0 })

    expect(response.status).toBe(200)
    expect(response.body.data.status).toBe('done')
    expect(response.body.data.completedAt).toBeTruthy()
  })
})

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

describe('Analytics', () => {
  it('returns project completion and overdue counts', async () => {
    const passwordHash = await bcrypt.hash('StrongPass1', 12)
    const user = await User.create({ name: 'Analyst', email: 'analyst@example.com', passwordHash })
    const login = await request(app).post('/api/v1/auth/login').send({
      email: 'analyst@example.com',
      password: 'StrongPass1',
    })
    const project = await Project.create({
      name: 'Analytics',
      key: 'ANA',
      owner: user._id,
      members: [{ user: user._id, role: 'owner', joinedAt: new Date() }],
    })
    await Task.create([
      { title: 'Done task', project: project._id, reporter: user._id, assignee: user._id, status: 'done', position: 65536, taskNumber: 1 },
      { title: 'Overdue task', project: project._id, reporter: user._id, assignee: user._id, status: 'todo', dueDate: new Date('2020-01-01'), position: 65536, taskNumber: 2 },
    ])

    const response = await request(app)
      .get(`/api/v1/analytics/projects/${project.id}`)
      .set('Authorization', `Bearer ${login.body.data.accessToken as string}`)

    expect(response.status).toBe(200)
    expect(response.body.data.completion.total).toBe(2)
    expect(response.body.data.completed).toBe(1)
    expect(response.body.data.pending).toBe(1)
    expect(response.body.data.overdue).toBe(1)
  })
})

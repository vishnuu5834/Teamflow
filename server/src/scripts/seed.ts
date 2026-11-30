import bcrypt from 'bcrypt'
import { connectDatabase, disconnectDatabase } from '../config/database.js'
import { env } from '../config/env.js'
import { Activity } from '../models/Activity.js'
import { Comment } from '../models/Comment.js'
import { Invitation } from '../models/Invitation.js'
import { Notification } from '../models/Notification.js'
import { Project } from '../models/Project.js'
import { Task } from '../models/Task.js'
import { User } from '../models/User.js'

async function seed() {
  await connectDatabase(env.MONGODB_URI)
  await Promise.all([
    User.deleteMany({}), Project.deleteMany({}), Task.deleteMany({}), Comment.deleteMany({}),
    Activity.deleteMany({}), Notification.deleteMany({}), Invitation.deleteMany({}),
  ])
  const passwordHash = await bcrypt.hash('DemoPass1', 12)
  const users = await User.create([
    { name: 'Alex Morgan', email: 'demo@devflow.app', passwordHash, jobTitle: 'Product Lead' },
    { name: 'Sam Lee', email: 'sam@devflow.app', passwordHash, jobTitle: 'Frontend Engineer' },
    { name: 'Jordan Kim', email: 'jordan@devflow.app', passwordHash, jobTitle: 'Backend Engineer' },
    { name: 'Taylor Chen', email: 'taylor@devflow.app', passwordHash, jobTitle: 'Designer' },
  ])
  const [alex, sam, jordan, taylor] = users
  if (!alex || !sam || !jordan || !taylor) throw new Error('Seed users were not created')

  const projects = await Project.create([
    { name: 'Product Launch', key: 'PLN', description: 'Launch the next DevFlow release', owner: alex._id, members: [{ user: alex._id, role: 'owner' }, { user: sam._id, role: 'admin' }, { user: jordan._id, role: 'member' }, { user: taylor._id, role: 'member' }] },
    { name: 'Mobile Experience', key: 'MOB', description: 'Improve mobile workflows', owner: sam._id, members: [{ user: sam._id, role: 'owner' }, { user: alex._id, role: 'admin' }, { user: taylor._id, role: 'member' }] },
    { name: 'Platform Reliability', key: 'OPS', description: 'Reliability and infrastructure work', owner: jordan._id, members: [{ user: jordan._id, role: 'owner' }, { user: alex._id, role: 'member' }] },
  ])
  const statuses = ['todo', 'in_progress', 'in_review', 'done'] as const
  const priorities = ['low', 'medium', 'high', 'urgent'] as const
  const assignees = [alex, sam, jordan, taylor]
  const tasks = []
  for (let projectIndex = 0; projectIndex < projects.length; projectIndex += 1) {
    const project = projects[projectIndex]
    if (!project) continue
    for (let index = 1; index <= 14; index += 1) {
      const assignee = assignees[index % assignees.length]
      const dueDate = new Date(Date.now() + (index % 5 === 0 ? -2 : index) * 24 * 60 * 60 * 1000)
      tasks.push({
        title: `${project.key} Task ${index}`,
        description: `Seeded task ${index} for ${project.name}`,
        project: project._id,
        assignee: assignee?._id,
        reporter: alex._id,
        status: statuses[index % statuses.length],
        priority: priorities[index % priorities.length],
        dueDate,
        tags: ['seed', project.key.toLowerCase()],
        position: (index % 5 + 1) * 65536,
        taskNumber: index,
        completedAt: statuses[index % statuses.length] === 'done' ? new Date() : null,
      })
    }
  }
  await Task.insertMany(tasks)
  await Comment.create({ task: (await Task.findOne())?._id, project: projects[0]?._id, author: sam._id, body: 'Seeded comment for review.' })
  await Activity.create({ project: projects[0]?._id, actor: alex._id, action: 'project_created', meta: { name: 'Product Launch' } })
  await Notification.create({ recipient: alex._id, type: 'task_assigned', message: 'Welcome to DevFlow', read: false })
  await disconnectDatabase()
  process.stdout.write('Seed complete. Demo login: demo@devflow.app / DemoPass1\n')
}

seed().catch(async (error: unknown) => {
  await disconnectDatabase()
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`)
  process.exit(1)
})

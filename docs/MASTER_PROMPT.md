# DevFlow – Master Prompt for GitHub Copilot (Agent Mode)

> **How to use this file**
> 1. Create the repo, then save **Part A** as `.github/copilot-instructions.md` (Copilot reads it automatically in every chat).
> 2. Save this whole file as `docs/MASTER_PROMPT.md` and attach it with `#file:docs/MASTER_PROMPT.md`.
> 3. Open Copilot Chat in **Agent mode** and paste the prompts from **Part C one phase at a time**. Do not paste everything at once: large single prompts make Copilot skip requirements. Finish, run, and commit each phase before starting the next.

---

# PART A – Project Context and Rules (goes in `.github/copilot-instructions.md`)

## Role
You are a senior full-stack engineer building **DevFlow**, a Jira/Trello-style project management platform. Tagline: *Plan Smarter. Collaborate Better. Deliver Faster.* It is a portfolio project for technical interviews, so code must be clean, typed, tested, secure, and explainable. It must be **fully functional against a real database**, never mocked UI.

## Stack (fixed)
**Frontend:** React 18, TypeScript (strict), Vite, Tailwind CSS, React Router DOM v6, Zustand (client/UI/auth state only), TanStack Query (all server state), Axios, React Hook Form + Zod (`@hookform/resolvers`), Recharts, Lucide React, dnd-kit (`@dnd-kit/core`, `@dnd-kit/sortable`).
**Backend:** Node 20, Express, TypeScript (strict), MongoDB + Mongoose, JWT, bcrypt, Socket.IO, Zod, Cloudinary.
**Testing/tools:** Vitest, Supertest, Postman collection, Git/GitHub. **Deploy:** Vercel (client), Render (server), MongoDB Atlas.

### Allowed supporting dependencies (justified; add nothing else without asking)
`cors`, `helmet`, `cookie-parser`, `dotenv`, `express-rate-limit`, `express-mongo-sanitize` (or equivalent sanitizing middleware), `multer` (uploads), `nodemailer` (reset/invite emails; log to console in dev), `node-cron` (deadline reminders), `tsx` + `nodemon` (dev runner), `mongodb-memory-server` (tests), `clsx`, `date-fns`.

## Monorepo layout
```
devflow/
├─ .github/copilot-instructions.md
├─ docs/ (MASTER_PROMPT.md, API.md, ARCHITECTURE.md)
├─ client/
│  └─ src/ { app/ (router, providers), components/ (ui, layout, shared), features/{auth,dashboard,projects,tasks,kanban,team,notifications,analytics,settings}/ (api, hooks, components, schemas, types), lib/ (axios, socket, utils), store/, pages/, styles/ }
├─ server/
│  └─ src/ { config/, models/, modules/{auth,users,projects,tasks,comments,notifications,activities,invitations,analytics,uploads}/ (routes, controller, service, schema), middleware/, sockets/, jobs/, utils/, tests/, app.ts, server.ts }
└─ README.md
```
Backend layering is strict: **route → validate (Zod) → controller (HTTP only) → service (business logic + DB) → model**. Controllers never touch Mongoose directly.

## Global coding rules
- TypeScript `strict: true`, no `any`. Share types between Zod schemas and TS via `z.infer`.
- Every request body, query, and param is validated with Zod middleware on the server; the same shapes are mirrored on the client forms.
- Uniform API envelope: `{ success: boolean, data?: T, message?: string, error?: { code: string, details?: unknown }, meta?: { page, limit, total } }`.
- Central error handler with custom `AppError(statusCode, code, message)`; wrap async handlers (no try/catch boilerplate in every controller). Never leak stack traces in production.
- Use proper HTTP codes (400 validation, 401 unauthenticated, 403 forbidden, 404, 409 conflict, 422 where useful, 429 rate limit).
- Pagination on every list endpoint (`page`, `limit`, max 100). Use `.lean()` for read queries, `select` only needed fields, and never return `passwordHash` or token hashes.
- Environment variables validated at startup with a Zod `env.ts`; app exits on invalid config. Provide `.env.example` for both apps.
- Small functions, meaningful names, JSDoc on service methods, comments only where logic is non-obvious.
- Frontend: every data screen handles **loading (skeletons), empty, and error states**. Forms show field-level errors and disable submit while pending. Use toasts for mutation results.
- Accessibility: semantic HTML, labels, focus states, `aria-*` on modals/dropdowns, keyboard support for dropdowns and dialogs.
- Responsive mobile-first; dark/light theme via Tailwind `class` strategy persisted in `localStorage` (default to system preference).
- Commit-ready code after each phase: it must compile (`tsc --noEmit`), lint, and run.

## Security requirements
- Passwords: bcrypt, cost 12, min 8 chars with complexity validation.
- **Token strategy:** short-lived **access token** (15 min JWT, returned in JSON body, held **in memory only** in the Zustand store, sent as `Authorization: Bearer`). Long-lived **refresh token** (7 days) in an **HTTP-only, Secure, SameSite cookie** (`SameSite=None; Secure` in production because Vercel and Render are different sites, `Lax` in dev), scoped to path `/api/auth`. Rotate the refresh token on every `/auth/refresh`, store only a **hash** of the current refresh token per session on the user, and revoke on logout/password change. Axios response interceptor: on 401, call `/auth/refresh` once (queue concurrent requests), retry, otherwise log out. On app load, call `/auth/refresh` to restore the session.
- Password reset: random 32-byte token, store only SHA-256 hash + 30-minute expiry, single use, same generic response whether or not the email exists.
- `helmet`, strict CORS (allowlist from env, `credentials: true`), rate limit on `/auth/*` (e.g. 10/15 min), body size limit, NoSQL-injection sanitizing, file-type and size validation on uploads (images ≤ 2 MB for avatars, attachments ≤ 10 MB, allowlisted MIME types).
- Socket.IO handshake must verify the access token; each user joins room `user:<id>`; project rooms `project:<id>` only if the user is a member.
- **Authorization is enforced on the backend.** Never trust client-sent roles or ids for permission decisions.

## Role-based access control (backend middleware `requireProjectRole(...)`)
| Action | Owner | Admin | Member |
|---|:-:|:-:|:-:|
| View project, tasks, comments | ✅ | ✅ | ✅ |
| Edit project details | ✅ | ✅ | ❌ |
| Delete project / transfer ownership | ✅ | ❌ | ❌ |
| Invite / remove members | ✅ | ✅ (cannot remove Owner or other Admins) | ❌ |
| Change member roles | ✅ | ❌ | ❌ |
| Create tasks | ✅ | ✅ | ✅ |
| Edit / delete any task | ✅ | ✅ | only tasks they created or are assigned to (status/priority only for assigned) |
| Comment | ✅ | ✅ | ✅ (edit/delete own only; Owner/Admin may delete any) |
Exactly one Owner per project; the Owner cannot leave without transferring ownership.

## Data models (Mongoose, `timestamps: true`)
- **User:** name, email (unique, lowercase, indexed), passwordHash (`select: false`), avatar {url, publicId}, jobTitle, bio, theme, refreshTokenHash (`select: false`), passwordResetToken/Expires (`select: false`), lastLoginAt.
- **Project:** name, description, status (`active | completed | archived`), startDate, deadline, owner → User, members `[{ user → User, role: owner|admin|member, joinedAt }]`, color/key (short code like `DEV`). Indexes: `members.user`, `owner`, text index on name/description, `status`.
- **Task:** title, description, project → Project, assignee → User (nullable), reporter → User, priority (`low|medium|high|urgent`), status (`todo|in_progress|in_review|done`), dueDate, tags [string], attachments `[{ url, publicId, name, mimeType, size, uploadedBy }]`, **position (number, order within a status column)**, completedAt, taskNumber (per-project sequence, e.g. `DEV-12`). Indexes: `{project, status, position}`, `{assignee, status}`, `{project, dueDate}`, text index on title/description/tags.
- **Comment:** task → Task, project → Project, author → User, body, editedAt. Index `{task, createdAt}`.
- **Notification:** recipient → User, type (`task_assigned | project_invitation | task_comment | deadline_approaching | task_status_changed`), message, entity {kind, id}, project, read (bool), readAt. Indexes `{recipient, read, createdAt}`; optional TTL of 90 days.
- **Activity:** project → Project, task → Task (optional), actor → User, action (`project_created | project_updated | task_created | task_assigned | task_status_changed | task_deleted | member_added | member_removed | comment_added`), meta (from/to values). Index `{project, createdAt: -1}`.
- **Invitation:** project → Project, invitedBy, email, role, tokenHash, status (`pending|accepted|declined|expired`), expiresAt (7 days). Unique partial index on `{project, email}` where pending. If the email belongs to a registered user, also create a notification.
- **Deletion rules (implement in services, using transactions where available):** deleting a project deletes its tasks, comments, activities, invitations and attachments in Cloudinary; deleting a task deletes its comments and attachments; removing a member unassigns their tasks in that project; deleting a user is out of scope.

## Socket events
Server → client: `notification:new`, `task:created`, `task:updated`, `task:moved`, `task:deleted`, `comment:added`. Emit from the **service layer** after a successful DB write through a single `socketService.emitToUser / emitToProject` helper. Client: one socket singleton connected after login, disconnected on logout, which **invalidates the relevant TanStack Query keys** on events (and appends to the notification cache).

## Deadline reminders
`node-cron` job every hour: find non-done tasks with `dueDate` within the next 24h that have no reminder yet (`reminderSentAt` field on Task) → create `deadline_approaching` notification for the assignee + emit socket event.

## Kanban ordering
Moving a card sends `PATCH /tasks/:id/move { status, position }`. Server computes a new `position` using the midpoint between neighbours (re-index the column if gaps fall below a threshold), updates status/`completedAt`, logs activity, notifies. Client uses TanStack Query **optimistic update** (`onMutate` snapshot → `onError` rollback + toast → `onSettled` invalidate).

## Definition of done (every phase)
1. Compiles with no TS errors, ESLint clean. 2. Runs locally. 3. Server logic covered by Vitest + Supertest tests for happy path, validation failure, and permission failure. 4. API documented in `docs/API.md`. 5. No `console.log` leftovers (use a logger such as a small wrapper). 6. Short summary of files created and how to verify.

---

# PART B – API Surface (reference for all phases)

Base path `/api/v1`. All routes except those marked *public* require a valid access token.

```
AUTH      POST /auth/register (public) · POST /auth/login (public) · POST /auth/refresh (cookie) · POST /auth/logout
          POST /auth/forgot-password (public) · POST /auth/reset-password/:token (public) · GET /auth/me
USERS     PATCH /users/me · PATCH /users/me/password · POST /users/me/avatar · GET /users/search?q= (for invites) · GET /users/:id
PROJECTS  GET /projects?search&status&page&limit&sort · POST /projects · GET /projects/:id · PATCH /projects/:id · DELETE /projects/:id
          GET /projects/:id/members · PATCH /projects/:id/members/:userId (role) · DELETE /projects/:id/members/:userId · POST /projects/:id/transfer-ownership
INVITES   POST /projects/:id/invitations · GET /invitations/mine · POST /invitations/:token/accept · POST /invitations/:id/decline
TASKS     GET /projects/:id/tasks?status&priority&assignee&search&sort=dueDate&order · POST /projects/:id/tasks
          GET /tasks/:id · PATCH /tasks/:id · DELETE /tasks/:id · PATCH /tasks/:id/move · POST /tasks/:id/attachments · DELETE /tasks/:id/attachments/:attachmentId
          GET /tasks/mine?status&priority&search · GET /search?q= (global: tasks + projects the user belongs to)
COMMENTS  GET /tasks/:id/comments · POST /tasks/:id/comments · PATCH /comments/:id · DELETE /comments/:id
ACTIVITY  GET /projects/:id/activities · GET /activities/recent (dashboard)
NOTIFS    GET /notifications?unread&page · GET /notifications/unread-count · PATCH /notifications/:id/read · PATCH /notifications/read-all
ANALYTICS GET /analytics/overview · GET /analytics/projects/:id   (aggregation pipelines)
HEALTH    GET /health (public)
```

**Analytics output** (all computed with aggregation pipelines, scoped to projects the user belongs to): project completion % (done / total tasks), tasks by status, tasks by priority, completed vs pending, overdue (`dueDate < now && status != done`), per-member task distribution (`$group` by assignee + `$lookup`), weekly activity for last 8 weeks (`$dateTrunc` / `$isoWeek` on `createdAt` vs `completedAt`).

---

# PART C – Phased Prompts (paste one at a time into Copilot Agent mode)

Each prompt starts with: *"Follow `.github/copilot-instructions.md` and `#file:docs/MASTER_PROMPT.md` strictly."*

### Phase 0 – Scaffolding & tooling
```
Follow .github/copilot-instructions.md and #file:docs/MASTER_PROMPT.md strictly.
Scaffold the monorepo (client/ and server/). Server: Express + TS with tsx dev script, build script, ESLint + Prettier, env.ts (Zod-validated), MongoDB connection with retry/logging, helmet/cors/cookie-parser/rate-limit/sanitize middleware, central AppError + error handler + asyncHandler, response helpers, /api/v1/health, graceful shutdown, Vitest + Supertest + mongodb-memory-server configured with one passing health test. Client: Vite React TS, Tailwind with dark mode 'class', path alias '@/', React Router skeleton with all 14 pages as placeholders, QueryClientProvider, Axios instance (baseURL from VITE_API_URL, withCredentials), ESLint/Prettier, Vitest + Testing Library. Add .env.example files, .gitignore, root README stub. Do NOT implement features yet. Finish with run instructions.
```

### Phase 1 – Authentication & profile
```
Implement Module 1 end to end. Backend: User model, register, login, refresh (rotating, hashed refresh token in HTTP-only cookie), logout, me, forgot/reset password (hashed token, nodemailer with console fallback in dev), change password, update profile, avatar upload to Cloudinary via multer memory storage, auth middleware, auth rate limiting, Zod validation, Supertest tests (success, duplicate email, wrong password, expired/invalid token, refresh rotation, reuse of an old refresh token revokes the session).
Frontend: Zustand auth store (access token in memory only, user, status), Axios interceptors with single-flight refresh queue, session restore on app load, ProtectedRoute and GuestRoute, Register/Login/ForgotPassword/ResetPassword pages with React Hook Form + Zod, polished AppLayout shell (sidebar, top bar with theme toggle and user menu, mobile drawer), Profile page (edit details, avatar upload with preview).
```

### Phase 2 – Projects, members, RBAC, invitations
```
Implement Modules 3 and 4. Backend: Project and Invitation models, CRUD with pagination/search/filter/sort, requireProjectRole middleware implementing the RBAC table, add/remove members, change roles, transfer ownership, invitation create/accept/decline (hashed token, 7-day expiry, notification for registered users), cascade deletion service, completion percentage computed from tasks (aggregation, not stored), activity logging helper. Tests must cover every cell of the RBAC table that matters (Member cannot edit project, Admin cannot delete project, etc.).
Frontend: Projects page (card grid, search, status filter, pagination, create/edit modal with RHF+Zod, delete confirm), Project Details page (overview, progress bar, tabs: Overview / Board / Team / Activity), Team Management page (member list with profile cards, role badges, role-change dropdown and remove button shown only when permitted, invite dialog with user search or email, pending invitations list, tasks assigned per member).
```

### Phase 3 – Tasks
```
Implement Module 5. Backend: Task model (with taskNumber sequence per project, position field, reminderSentAt), CRUD, assign, priority/status updates, filtering by status/priority/assignee, text search, sort by dueDate, attachments upload/delete (Cloudinary, MIME + size validation), permission rules from the RBAC table, activity logging for create/assign/status change/delete, validation that assignee is a project member. Tests for filters, permissions, and invalid assignee.
Frontend: task list view with filter/sort/search toolbar (URL query params as source of truth), create/edit task dialog (RHF+Zod, tag input, assignee select from project members, date picker, attachment dropzone), Task Details side panel/modal (all fields inline-editable, attachments, activity timeline), 'My Tasks' view.
```

### Phase 4 – Kanban board
```
Implement Module 6. Backend: PATCH /tasks/:id/move with midpoint position calculation and column re-indexing, completedAt handling, activity log, notification to assignee on status change. Frontend: Kanban page with four columns (To Do, In Progress, In Review, Done) using dnd-kit (DndContext, SortableContext, DragOverlay, pointer + keyboard sensors, touch support), cards showing title, priority badge, assignee avatar, due date (red when overdue), per-column count, filters (assignee/priority/search), click opens the Task Details panel. Use TanStack Query optimistic updates with rollback and toast on failure. Handle empty columns as valid drop targets. Add a test for the move endpoint (ordering + status change).
```

### Phase 5 – Comments, activity, notifications (real-time)
```
Implement Modules 7 and 8. Backend: Comment CRUD (edit/delete own; Owner/Admin may delete any), Activity endpoints, Notification model and service (createNotification persists then emits via Socket.IO), Socket.IO server with JWT handshake auth and user/project rooms, notification triggers (task assigned, project invitation, comment on assigned task, relevant status change, deadline approaching via node-cron hourly job with reminderSentAt de-duplication), never notify the actor about their own action. Tests for notification creation and the cron job logic (pure function).
Frontend: socket singleton lifecycle tied to auth, event → query invalidation, comments section in Task Details (add/edit/delete with timestamps and 'edited' label), Activity feed component, notification bell dropdown with unread badge, mark as read / mark all read, Notifications page with history, filters and pagination, toast for incoming real-time notification.
```

### Phase 6 – Dashboard & analytics
```
Implement Modules 2 and 9. Backend: analytics service using MongoDB aggregation pipelines (see Part B 'Analytics output'), /analytics/overview and /analytics/projects/:id, dashboard stats (total/active/completed projects, assigned/pending/completed/overdue tasks, recent activities, upcoming deadlines for next 7 days). Index-aware queries. Tests with seeded data verifying counts.
Frontend: Dashboard (stat cards, recent activity, upcoming deadlines, completion chart) and Analytics page with Recharts (project completion, tasks by status [pie/donut], tasks by priority [bar], completed vs pending, overdue, team distribution [horizontal bar], weekly activity [line/area]), project selector, responsive charts, chart colors that work in dark mode, empty-state when no data.
```

### Phase 7 – Search, settings, landing, polish
```
Implement Module 10 and remaining pages. Global search (debounced command-palette style dropdown, Ctrl/Cmd+K, searches tasks + projects the user belongs to, keyboard navigable), Settings page (profile, change password, theme, notification preferences stored on User), polished Landing page (hero with tagline 'Plan Smarter. Collaborate Better. Deliver Faster.', features, how it works, CTA; redirects authed users to dashboard), 404 page, error boundary, skeleton loaders everywhere, consistent empty states, favicon/meta tags. Run an accessibility and responsive pass (375px, 768px, 1280px).
```

### Phase 8 – Seed data, docs, tests, deployment
```
Add a `npm run seed` script creating 4 users (one demo login documented in README), 3 projects with mixed roles, ~40 tasks across statuses/priorities/dates (some overdue), comments, activities and notifications. Generate: docs/API.md, docs/ARCHITECTURE.md (diagram in Mermaid: client ↔ API ↔ MongoDB, Socket.IO, Cloudinary), Postman collection export in docs/postman/, final README with screenshots placeholders, GitHub Actions CI (install, lint, typecheck, test for both apps), vercel.json for SPA rewrites, Render config notes (build/start commands, env vars, CORS + cookie settings for cross-site), production checklist. Review the whole repo for leftover TODOs, unused code, missing validation, and missing permission checks, and fix them.
```

---

# PART D – Quality Gate Prompts (use after any phase if something looks off)

- **Security review:** `Review the server code for authorization gaps. For every route, list the required role and show where it is enforced. Fix any route that relies only on the client or lacks a membership check.`
- **Performance review:** `List every Mongoose query in the tasks and analytics modules, confirm which index serves it, add missing indexes, and remove N+1 patterns.`
- **Type/lint pass:** `Run tsc --noEmit and eslint on both apps, fix all issues without using 'any' or @ts-ignore.`
- **Explain-for-interview:** `Write docs/INTERVIEW_NOTES.md explaining the auth flow, RBAC design, Kanban ordering algorithm, real-time architecture, and aggregation pipelines, with the trade-offs I should be ready to discuss.`

# PART E – Stretch goals (only after everything above works)
Project templates, task subtasks/checklists, @mentions in comments, calendar view of deadlines, CSV export, audit log filters, E2E tests with Playwright.

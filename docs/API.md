# DevFlow API

Base URL: `/api/v1`

All endpoints use:

```json
{ "success": true, "data": {}, "message": "optional" }
```

Errors use:

```json
{ "success": false, "error": { "code": "ERROR_CODE", "details": "optional" } }
```

## Authentication

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Create an account and start a session |
| POST | `/auth/login` | Public | Return an access token and set a refresh cookie |
| POST | `/auth/refresh` | Refresh cookie | Rotate refresh token and return a new access token |
| POST | `/auth/logout` | Bearer | Revoke refresh session |
| POST | `/auth/forgot-password` | Public | Return a generic reset response |
| POST | `/auth/reset-password/:token` | Public | Set a new password with a hashed, expiring reset token |
| GET | `/auth/me` | Bearer | Return the current user |

Access tokens are sent as `Authorization: Bearer <token>`. Refresh tokens are HTTP-only cookies scoped to `/api/v1/auth`.

## Users

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| PATCH | `/users/me` | Bearer | Update name, job title, bio, or theme |
| PATCH | `/users/me/password` | Bearer | Change password and revoke refresh session |
| POST | `/users/me/avatar` | Bearer | Upload a JPG, PNG, or WebP avatar (2 MB maximum) |

## Projects and invitations

| Method | Endpoint | Minimum role | Description |
|---|---|---|---|
| GET | `/projects` | Member | Paginated project list for projects where the user is a member |
| POST | `/projects` | Authenticated | Create a project owned by the current user |
| GET | `/projects/:id` | Member | Get project details |
| PATCH | `/projects/:id` | Admin | Update project details |
| DELETE | `/projects/:id` | Owner | Delete a project |
| PATCH | `/projects/:id/members/:userId` | Owner | Change a member role |
| DELETE | `/projects/:id/members/:userId` | Admin | Remove a member; Admin cannot remove Owner or another Admin |
| POST | `/projects/:id/transfer-ownership` | Owner | Transfer ownership to an existing member |
| POST | `/projects/:id/invitations` | Admin | Create a seven-day project invitation |
| GET | `/invitations/mine` | Bearer | List pending invitations |
| POST | `/invitations/:token/accept` | Bearer | Accept an invitation |
| POST | `/invitations/:id/decline` | Bearer | Decline an invitation |

## Tasks

| Method | Endpoint | Minimum role | Description |
|---|---|---|---|
| GET | `/projects/:id/tasks` | Member | List and filter project tasks |
| POST | `/projects/:id/tasks` | Member | Create a project task |
| GET | `/tasks/:id` | Member | Get task details |
| PATCH | `/tasks/:id` | Project role rules | Update a task |
| DELETE | `/tasks/:id` | Owner/Admin or task creator/assignee | Delete a task |
| GET | `/tasks/mine` | Bearer | List tasks assigned to the current user |
| PATCH | `/tasks/:id/move` | Member | Move a task to another status and position |

## Comments, activity, and notifications

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/tasks/:id/comments` | Member | List task comments |
| POST | `/tasks/:id/comments` | Member | Add a comment |
| PATCH | `/comments/:id` | Comment author | Edit a comment |
| DELETE | `/comments/:id` | Comment author, Owner, or Admin | Delete a comment |
| POST | `/tasks/:id/attachments` | Member | Upload an allowlisted attachment up to 10 MB |
| DELETE | `/tasks/:id/attachments/:attachmentId` | Member | Delete a task attachment |
| GET | `/projects/:id/activities` | Member | List project activity |
| GET | `/activities/recent` | Bearer | List recent activity across the user's projects |
| GET | `/notifications` | Bearer | Paginated notification history |
| GET | `/notifications/unread-count` | Bearer | Get unread notification count |
| PATCH | `/notifications/:id/read` | Bearer | Mark one notification read |
| PATCH | `/notifications/read-all` | Bearer | Mark all notifications read |

## Analytics

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/analytics/overview` | Bearer | Dashboard totals and scoped task summaries |
| GET | `/analytics/projects/:id` | Member | Project completion, status, priority, member, overdue, and weekly activity aggregations |

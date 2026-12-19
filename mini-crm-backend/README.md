# Mini CRM – Backend

REST API for the Mini CRM, built with Node.js (ES modules), Express and MongoDB (Mongoose). Authentication uses JWT access tokens and bcrypt.

## Setup

```bash
npm install
cp .env.example .env
npm run seed
npm run dev
```

The API starts on `http://localhost:5000`.

### Environment variables

| Name | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string (MongoDB Atlas) |
| `JWT_SECRET` | Long random string used to sign tokens |
| `CLIENT_URL` | Frontend URL allowed by CORS. Several URLs can be separated with commas |
| `PORT` | Server port (set automatically on Render) |

The server exits on start if `MONGO_URI` or `JWT_SECRET` is missing.

### Demo accounts

All demo accounts use the password `password123`.

| Email | Role |
|---|---|
| admin@crm.com | admin |
| john@crm.com | user |
| priya@crm.com | user |

`npm run seed` clears the database and recreates the demo data, so run it only on a fresh database.

## Project structure

```
app.js                Express app, security middleware, routes, error handling
server.js             Environment checks, database connection, server start
seed.js               Demo data
config/db.js          MongoDB connection
models/               User, Company, Lead, Task
middleware/auth.js    JWT authentication
middleware/roles.js   Role check (allowRoles)
routes/               auth, users, leads, companies, tasks, dashboard
```

## API

All routes except login require the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Health check |
| POST | /api/auth/login | Log in, returns token and user |
| GET | /api/auth/me | Current user |
| PATCH | /api/auth/change-password | Change own password |
| GET | /api/users | List team members |
| POST | /api/users | Add a team member (admin) |
| GET | /api/dashboard | Dashboard counts (aggregation) |
| GET | /api/leads | List leads with `page`, `limit`, `search`, `status` |
| POST | /api/leads | Create a lead |
| GET | /api/leads/:id | Get a lead |
| PUT | /api/leads/:id | Update a lead |
| PATCH | /api/leads/:id/status | Update a lead's status |
| DELETE | /api/leads/:id | Soft delete a lead (admin) |
| GET | /api/companies | List companies |
| POST | /api/companies | Create a company |
| GET | /api/companies/:id | Company details with its leads |
| GET | /api/tasks | List tasks (`mine=true` for own tasks) |
| POST | /api/tasks | Create a task for a lead |
| PATCH | /api/tasks/:id/status | Update a task's status (assignee only) |

## Authorization

- **Authentication:** `POST /api/auth/login` compares the password with the stored bcrypt hash and returns a JWT containing the user id, valid for one day. The `protect` middleware verifies the token on every other route, loads the user and sets `req.user`. A missing or invalid token returns `401`.
- **Roles:** users have a `role` of `admin` or `user`. `allowRoles("admin")` runs after `protect` and returns `403` for anyone else. It guards creating users and deleting leads. There is no public sign-up, so admins create every account.
- **Task status:** `PATCH /api/tasks/:id/status` compares the task's `assignedTo` with `req.user._id` and returns `403` if they differ. Only the assigned user can change a task's status, including admins.
- **Soft delete:** deleting a lead sets `isDeleted: true`. Lead queries, dashboard counts, company details and task creation all filter on `isDeleted: false`.

## Dashboard

`GET /api/dashboard` runs two aggregation pipelines (`$match`, `$group`, `$sum`, `$cond`) for total and qualified leads, and for tasks due today and completed tasks.

## Production notes

- `helmet` sets secure HTTP headers and `express-rate-limit` limits login attempts.
- Search input is escaped before it is used in a regular expression, and page size is capped at 100.
- Indexes are defined on leads and tasks for the common queries.
- Unexpected errors return a generic message and are logged on the server.

## Deploy on Render

1. Create a new **Web Service** from the GitHub repository and set the root directory to `backend`.
2. Build command: `npm install`. Start command: `npm start`.
3. Health check path: `/health`.
4. Add the environment variables `MONGO_URI`, `JWT_SECRET` and `CLIENT_URL` (the Vercel URL, for example `https://your-app.vercel.app`).
5. In MongoDB Atlas, allow network access from `0.0.0.0/0`.
6. Run `npm run seed` once from your machine with the Atlas `MONGO_URI` to create the demo data.

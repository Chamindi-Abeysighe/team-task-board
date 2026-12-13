# Team Task Board

A small full stack app where signed-in users create projects, add tasks, move them between To Do / In Progress / Done, and discuss each task in live comments. A manager view counts overdue tasks per team member.

**Stack:** React (Vite) · ASP.NET Core 8 Web API · MySQL 8 · Firebase Authentication + Firestore

## Features

- Sign up, log in and log out with Firebase Auth (email and password)
- Protected routes: signed-out users are redirected to login
- Create and list projects
- Board with three columns; add, edit, delete and move tasks
- Task form validation (title required, due date not in the past, priority Low/Medium/High)
- Filter tasks by priority and search by title
- Task details panel with live comments (Firestore `onSnapshot`)
- Overdue report: overdue, not-done tasks per assignee
- Loading, empty and error states for API calls; responsive layout

## Prerequisites

- Node.js 18 or newer
- .NET SDK 8
- MySQL 8
- A free Firebase project (Authentication with Email/Password, and Firestore)

## Setup

### 1. Database

```
mysql -u root -p
```

Then, at the `mysql>` prompt (use the real path to this repo):

```
source /path/to/team-task-board/database/schema.sql
source /path/to/team-task-board/database/seed.sql
```

`schema.sql` drops and recreates the `task_board` database, so it is safe to re-run. `seed.sql` adds sample users, projects and tasks. The seed users have fake Firebase IDs, so you cannot log in as them; sign up in the app to get a real account. The overdue report query is in `database/overdue_report.sql`.

### 2. Firebase

1. Create a Firebase project.
2. **Authentication → Sign-in method:** enable Email/Password.
3. **Firestore Database:** create a database.
4. **Firestore → Rules:** paste the contents of `firestore.rules` and publish.
5. **Project settings → General:** register a Web app and copy its config values.

### 3. Backend

```
cd backend/TaskBoard.API
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:Default" "server=localhost;port=3306;database=task_board;user=root;password=YOUR_PASSWORD"
```

Set your Firebase project ID in `appsettings.json` (`Firebase:ProjectId`), then:

```
dotnet run
```

The API listens on `http://localhost:5049`. [CHECK: Swagger status]

### 4. Frontend

```
cd frontend
npm install
copy .env.example .env
```

Fill in `.env` with your Firebase values, then:

```
npm run dev
```

Open `http://localhost:5173`, sign up, and create a project.

## Environment variables

| File | Variable | Purpose |
|---|---|---|
| `frontend/.env` | `VITE_API_URL` | Base URL of the API |
| `frontend/.env` | `VITE_FIREBASE_*` | Firebase web app config (API key, auth domain, project ID, and so on) |
| API user-secrets or env | `ConnectionStrings:Default` | MySQL connection string (keeps the password out of the repo) |
| `appsettings.json` | `Firebase:ProjectId` | Used to validate Firebase ID tokens |

Only `.env.example` files are committed. No secrets or service account keys are in the repo.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/projects` | List the signed-in user's projects |
| POST | `/api/projects` | Create a project |
| GET | `/api/projects/{id}/tasks` | List tasks (`status`, `priority`, `search`, `page`, `pageSize`) |
| POST | `/api/projects/{id}/tasks` | Create a task |
| PUT | `/api/tasks/{id}` | Update a task, including status changes |
| DELETE | `/api/tasks/{id}` | Delete a task |
| GET | `/api/reports/overdue-by-user` | Overdue, not-done tasks per assignee |

Every request needs `Authorization: Bearer <Firebase ID token>`. A ready-made set of requests is in `backend/api-requests.http` (VS Code REST Client extension).

Status codes used: 200, 201, 204, 400, 401, 404, 500. All errors share one JSON shape:

```json
{ "status": 400, "error": "ValidationFailed", "message": "One or more fields are invalid.", "details": { "Title": ["Title is required."] } }
```

## Design decisions

**EF Core instead of Dapper.** I chose Entity Framework Core because it maps rows to C# classes for me, parameterises queries by default (protection from SQL injection), and keeps simple CRUD short. For the overdue report I used a hand-written SQL query through `Database.SqlQuery`, because a JOIN with GROUP BY reads more clearly as plain SQL.

**Layers.** Controllers only handle HTTP (routes and status codes). Services hold the logic and all database access. DTOs define what goes in and out, so database models are never sent directly to the browser.

**Authentication.** The frontend logs in with Firebase and sends the ID token as a Bearer token. The API validates the token's signature (using Google's public keys), issuer, audience (the Firebase project ID) and expiry. A missing, invalid or expired token returns 401; the Firebase SDK refreshes tokens in the browser. The first time a user signs in, the API creates a row in `users` whose `id` is the Firebase UID.

**Ownership.** The user ID always comes from the verified token, never from the request body. Every project and task query is filtered by the owner, and a task is found only through a project the user owns. Someone else's project or task returns **404**, not 403, so the API does not reveal that it exists.

**Index.** `idx_tasks_project_status_priority` on `tasks (project_id, status, priority)`. The task list always filters by `project_id` and often by `status` and `priority`, so MySQL can jump straight to the matching rows instead of scanning the table. [PASTE the EXPLAIN output here, showing the key used.] A title search uses `LIKE '%text%'`, which cannot use this index, but it only scans the rows of one project.

**Overdue report.** One query with a JOIN and GROUP BY (see `database/overdue_report.sql`). It counts tasks with a past due date that are not Done, grouped by assignee, limited to projects owned by the signed-in user.

**Firestore for comments, MySQL for tasks.** Comments are small, append-only and need to appear live for everyone, which Firestore's `onSnapshot` does with no extra server code. Tasks are relational (users, projects, tasks) and need joins, constraints and aggregation, which MySQL is better at. The trade-off is two data stores to keep consistent (see known gaps).

**Frontend structure.** Functional components and hooks. API and Firestore calls live in `src/services`, with small hooks (`useAsync`, `useDebounce`, `useComments`) on top.

## Use of AI tools

I used an AI assistant (Claude) as a step-by-step learning aid while building this project, for explanations, code suggestions and debugging help. I ran, tested and reviewed everything I submit, and I can explain each part in the follow-up interview. [CHECK: edit this so it is true for you.]

## Testing

- API requests: `backend/api-requests.http`
- [CHECK: add automated tests here if you write any]

## Known gaps

- Firestore rules cannot see MySQL, so any signed-in user who knows a task ID could read its comments. A fix would be to have the API copy each task's owner into Firestore using the Firebase Admin SDK.
- Deleting a task does not delete its Firestore comments.
- `LIKE '%text%'` search will slow down with very large tables. A full-text index would fix it.
- Creating the user row on first sign-in could, in rare cases, race if two first requests arrive at the same moment.
- [CHECK: Swagger page error, if not fixed]
- [CHECK: frontend pagination, if not built. The API supports `page`, `pageSize` and `totalCount`.]
- [CHECK: anything else you did not finish]

## What I would do next

Automated tests (xUnit for a service, a React component test), Docker Compose to start the API and MySQL together, drag and drop between columns, and deployment.

## Git workflow

Work is done on feature branches and merged through pull requests, with small commits in the form `type(area): description`.
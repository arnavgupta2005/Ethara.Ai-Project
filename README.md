# Team Task Manager

A full‑stack Team Task Manager built with Node.js, Express, and MongoDB. It supports authentication, project creation, task assignment, status updates, and a simple dashboard.

## Features
- User authentication (signup/login) with JWT
- Roles: admin and member
- Projects: create and list
- Tasks: create, assign, update status, view by project
- Dashboard: total, completed, pending, overdue tasks
- Simple multi‑page frontend (HTML/CSS/JS)

## Tech Stack
- Backend: Node.js, Express
- Database: MongoDB (Atlas supported)
- Frontend: HTML, CSS, Vanilla JS

## Folder Structure
```
/models
/controllers
/routes
/middleware
/config
/public
server.js
```

## Setup
1. Install dependencies
```
npm install
```

2. Create `.env`
```
PORT=5000
MONGODB_URI=<your_mongodb_connection_string>
JWT_SECRET=<your_secret>
```

3. Run the server
```
npm start
```

## Frontend Pages
- `/` → Login/Signup
- `/dashboard.html` → Dashboard + My Tasks
- `/projects.html` → Create & View Projects
- `/tasks.html` → Create/Assign/Update Tasks

## API Endpoints
### Auth
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Projects
- `POST /api/projects/create`
- `GET /api/projects/my-projects`

### Tasks
- `POST /api/tasks/create`
- `PATCH /api/tasks/update-status/:taskId`
- `PATCH /api/tasks/assign/:taskId`
- `GET /api/tasks/my-tasks`
- `GET /api/tasks/project/:projectId`

### Users (admin only)
- `GET /api/users`

### Dashboard
- `GET /api/dashboard/stats`

## How It Works (Flow)
1. Admin creates members using signup.
2. Admin logs in and creates a project.
3. Admin creates tasks and assigns them to members.
4. Members log in, view their tasks, and update status.
5. Dashboard shows overall task stats.

## Notes
- Use MongoDB Atlas or local MongoDB.
- Admin can assign tasks and manage users.
- Members can update their own task status.

## License
MIT

# Task & Project Management Frontend (React)

Single-page web application for the Task & Project Management System built with React 19, Vite, React Router, Axios, and Tailwind CSS.

## Screens & Capabilities

- **Login & Registration (`/login`)**: Authenticate with existing credentials or register a new `user` account.
- **Projects List (`/projects`)**:
  - Admins can create, edit, and delete projects and view total/overdue task counts.
  - Users see projects containing tasks assigned to them.
- **Project Details & Task List (`/projects/:id`)**:
  - Filter tasks by status (`TODO`, `IN_PROGRESS`, `OVERDUE`, `DONE`, `CLOSED`) and priority (`LOW`, `MEDIUM`, `HIGH`).
  - Update task status inline; `OVERDUE` tasks cannot move back to `IN_PROGRESS`, and only Admins see the **Close Task** action.
- **Tasks Overview (`/tasks`)**:
  - Central view for monitoring all tasks (Admin) or managing assigned tasks (User), including an on-demand **Check Overdue** trigger for Admins.
- **Create Task Form (`/tasks/new`)**:
  - Admin-only form supporting project selection, assignee selection, priority, due date, and API validation error reporting.

## Project Structure

```text
src/
  api/client.js           # Axios instance with Bearer token and 401 handling
  components/
    Layout.jsx            # Top navigation bar and role display
    ProtectedRoute.jsx    # Auth and admin route guard
    StatusBadge.jsx       # Status and priority indicators
    TaskRowActions.jsx    # Shared status transition and overdue closure controls
  context/
    auth-context.js
    AuthContext.jsx       # Session restoration, login, register, logout state
  hooks/useAuth.js
  pages/
    LoginPage.jsx
    ProjectsListPage.jsx
    ProjectDetailsPage.jsx
    TasksPage.jsx
    CreateTaskPage.jsx
```

## Requirements

- Node.js 20+
- npm 10+

## Local Setup

1. Install dependencies and configure the API URL:

```bash
npm install
cp .env.example .env
```

2. Ensure `.env` points to the running Laravel API:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

3. Start the dev server:

```bash
npm run dev
```

## Scripts

```bash
npm run lint     # Run oxlint checks
npm run build    # Production bundle to dist/
npm run preview  # Preview production build locally
```

## Deployment (Vercel / Netlify)

Both platforms are preconfigured for client-side routing (`vercel.json` and `netlify.toml`).

### Vercel

1. Import this repository in Vercel.
2. Select **Vite** as the framework preset (`npm run build`, output directory `dist`).
3. Set environment variable `VITE_API_URL` to your deployed Laravel API URL (`https://<laravel-app>.up.railway.app/api`).
4. Deploy.

### Netlify

1. Import this repository in Netlify (`npm run build`, publish directory `dist`).
2. Set environment variable `VITE_API_URL` to your deployed Laravel API URL (`https://<laravel-app>.up.railway.app/api`).
3. Deploy.

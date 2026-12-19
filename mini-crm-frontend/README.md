# Mini CRM – Frontend

React single-page app for the Mini CRM, built with Vite, React Router, Axios and MUI.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

The app starts on `http://localhost:5173`.

### Environment variables

| Name | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL, ending in `/api` |

### Demo accounts

All demo accounts use the password `password123`.

| Email | Role |
|---|---|
| admin@crm.com | Manager (admin) |
| john@crm.com | Salesperson (user) |
| priya@crm.com | Salesperson (user) |

## Project structure

```
src/
  api.js                  Axios instance with token and error handling
  App.jsx                 Routes
  theme.js                MUI theme
  context/AuthContext.jsx Logged-in user, login and logout
  components/             Layout, ProtectedRoute, StatusChip, Toast, ChangePassword
  pages/                  Login, Dashboard, Leads, LeadForm, Companies, CompanyDetail, Tasks, Team
```

## How it works

- **Login:** required-field validation, then `POST /auth/login`. API errors are shown on the form. The token is stored in `localStorage` and sent with every request. An expired token logs the user out automatically.
- **Protected routes:** `ProtectedRoute` renders the sidebar layout for logged-in users and redirects everyone else to `/login`.
- **Leads:** page, search and status filter are sent to the API as query parameters, so pagination, search and filtering happen on the server.
- **Roles:** admins see the Team page and the lead delete button. The backend enforces the same rules, so the UI only reflects what the API allows.
- **Tasks:** the status dropdown is enabled only for the user the task is assigned to.

## Deploy on Vercel

1. Import the GitHub repository and set the root directory to `frontend`.
2. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
3. Add the environment variable `VITE_API_URL` with the Render URL followed by `/api`, for example `https://your-api.onrender.com/api`.
4. `vercel.json` rewrites every route to `index.html`, so refreshing any page works.
5. After the first deploy, set `CLIENT_URL` on Render to the Vercel URL.

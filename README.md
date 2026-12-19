# IncidentDesk

A full-stack incident management dashboard built with the MERN stack. Teams can log, assign and track service incidents, and see analytics such as incident trends, severity breakdown and average resolution time.

**Live demo / video: https://drive.google.com/file/d/1LQLJ15UJouCfHnbKtlEIU8sCnqxnwuqT/view?usp=drivesdk

## The problem it solves

When a service goes down, teams often track it across chats and spreadsheets. IncidentDesk gives them one place to record an incident, assign an owner, update its status and see what needs attention first.

## Features

- Registration and login with **JWT authentication** and bcrypt password hashing
- **Role-based authorization** with three roles:

| Role | Can do |
|---|---|
| Admin | Everything, including deleting incidents and changing user roles |
| Engineer | Create incidents, edit incidents they created or are assigned to |
| Viewer | Read-only access |

- **CRUD** for incidents (create, read, update, delete)
- **Analytics dashboard**: totals, reported vs resolved trend (7/30/90 days), severity donut chart, busiest service, average resolution time (MTTR) and a rule-based insight
- **Search, filter and sort** (by title or service, severity, status, newest or severity)
- Pagination
- **Form validation** on both the client and the server
- Central **error handling** with consistent JSON errors
- **Responsive UI**: sidebar becomes a drawer on mobile, tables become cards
- Team page for admins to manage roles

## Tech stack

| Layer | Technology |
|---|---|
| Database | MongoDB (Atlas), Mongoose |
| Backend | Node.js, Express.js, JWT, bcryptjs, express-validator |
| Frontend | React (Vite), React Router, Axios, Recharts, lucide-react |
| Testing | Postman |
| AI tool | Code0 VS Code extension |

## Architecture

```mermaid
flowchart LR
  A[React client<br/>Vite :5173] -- "HTTP + JWT" --> B[Express API<br/>:5000]
  B --> C[Middleware<br/>auth, validate, errors]
  C --> D[Controllers]
  D --> E[(MongoDB<br/>users, incidents)]
```

**Backend pattern:** routes define URLs, middleware runs checks (token, role, validation), controllers hold the logic, and models describe the data.

```
incidentdesk/
├── server/
│   ├── config/        database connection
│   ├── controllers/   auth, incidents, users
│   ├── middleware/    auth (JWT + roles), validate, error
│   ├── models/        User, Incident
│   ├── routes/        authRoutes, incidentRoutes, userRoutes
│   ├── utils/         AppError, asyncHandler
│   ├── app.js         Express setup
│   ├── server.js      entry point
│   └── seed.js        creates the first admin
├── client/src/
│   ├── api/           axios instance with token interceptor
│   ├── context/       AuthContext (login state)
│   ├── components/    Sidebar, AppLayout, charts, modal, ...
│   ├── pages/         Overview, Incidents, Team, Login, Register
│   └── hooks/         useDebounce
├── postman/           API collection
└── docs/              testing notes, API reference, Code0 log, screenshots
```

## Setup and installation

**Prerequisites:** Node.js 18+, Git, and a MongoDB database (a free MongoDB Atlas cluster or a local MongoDB).

```bash
git clone https://github.com/SnehaDhonde06/incidentdesk.git
cd incidentdesk
```

**1. Backend**
```bash
cd server
npm install
```
Create `server/.env` by copying `.env.example`, then fill in:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=<your connection string, including the database name /incidentdesk>
JWT_SECRET=<any long random string>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
TIMEZONE=Asia/Kolkata
```

**2. Frontend**
```bash
cd ../client
npm install
```
Create `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

## Running the application

Open two terminals.

```bash
# Terminal 1: backend
cd server
npm run seed     # one time: creates the admin user
npm run dev      # API on http://localhost:5000
```
```bash
# Terminal 2: frontend
cd client
npm run dev      # app on http://localhost:5173
```

**Default admin (created by the seed script, for local testing only):** `admin@incidentdesk.com` / `Admin@123`
New users register from the app as Engineer or Viewer. Public signup can never create an Admin.

The dashboard starts empty. Create incidents from **Incidents, then New incident**.

## API overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Logged in |
| GET | `/api/incidents` (search, severity, status, sort, page) | Logged in |
| GET | `/api/incidents/analytics?range=7\|30\|90` | Logged in |
| GET | `/api/incidents/stats` | Logged in |
| GET | `/api/incidents/:id` | Logged in |
| POST | `/api/incidents` | Admin, Engineer |
| PUT | `/api/incidents/:id` | Admin, or the creator or assignee |
| DELETE | `/api/incidents/:id` | Admin |
| GET | `/api/users` (`?all=true` for admins) | Admin, Engineer |
| PATCH | `/api/users/:id/role` | Admin |

Full details: [docs/API.md](docs/API.md). Postman collection: [postman/](postman/).

## Screenshots

| Dashboard | Incidents |
|---|---|
| ![Dashboard](docs/screenshots/03-dashboard.png(1).png) | ![Incidents](docs/screenshots/04-incidents.png.png) |

| Create incident | Mobile |
|---|---|
| ![Create](docs/screenshots/05-create-modal.png.png) | ![Mobile](docs/screenshots/07-mobile.png.png) |

More in [docs/screenshots](docs/screenshots/).

## Testing

Tested manually through the UI and with Postman (auth, role rules, validation, search/filter/sort, analytics, error cases). Test cases and results are in [docs/TESTING.md](docs/TESTING.md).

## AI development experience (Code0)

I used the **Code0 VS Code extension** during development, mainly to explain code, debug errors, Backend review, API debugging, API test cases. I treated its output as a suggestion: I read it, tested it myself, and changed what I could not explain or did not need.

#	Task	How Code0 helped	What I verified myself	Outcome
1	Backend review | Explained backend architecture and identified possible issues	| Checked routes, controllers and models |	Understood backend flow
2	API debugging | Investigated the user role update API and possible 404 causes	| Tested the endpoint in Postman |	Identified route issues, if confirmed
3	API test cases | Suggested test scenarios and expected responses | Executed requests and checked status codes | Validated API functionality

Detailed log: [docs/CODE0_LOG.md](docs/CODE0_LOG.md).

## Security notes

- Passwords are hashed with bcrypt and never returned by the API.
- Public registration cannot create admins.
- Search input is regex-escaped, and filters accept only known values (guards against NoSQL injection).
- Secrets live in `.env`, which is git-ignored.

## Known limitations

- No password reset or email verification.
- JWT is stored in `localStorage` (httpOnly cookies would be more secure).
- No automated unit tests, only manual and Postman testing.
- Incidents resolved before the `resolvedAt` field was added do not appear in the resolved-per-day chart.
- Insights are rule-based, not machine-learning based.
- Not deployed; runs locally.

## Possible improvements

Comments and activity history on incidents, email notifications, automated tests (Jest and Supertest), deployment.

## Author

**Sneha Dhonde** · Software Developer Intern assessment for Frigga Cloud

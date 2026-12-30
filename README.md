# NoteFlow

A full-stack notes app with authentication and rich text editing.
Cohort 10 MERN (NodeJS + ReactJS) assignment by Hirtik Kumar.

## Features
- Sign up, log in and log out (JWT, bcrypt password hashing)
- Create, edit and delete notes, private to each user
- Rich text editor, search, JSON export and import
- Dashboard statistics, profile page, light and dark themes
- Responsive layout with animated 3D background and reduced-motion support
- Pino logging (tokens and cookies redacted) and central error handling

## Tech stack
| Layer | Tools |
|---|---|
| Frontend | React, TypeScript, Vite, React Router, Motion, Lucide |
| Backend | Node.js, Express, TypeScript, Pino |
| Database | MySQL |
| Testing | Jest (frontend), Mocha, Chai and Sinon (backend) |
| Code quality | SonarQube |

## Setup
You need Node.js (current LTS) and a running MySQL server.

1. Create the database: `mysql -u root -p < backend/sql/schema.sql`
2. Start the backend:
   ```bash
   cd backend
   cp .env.example .env   # set DB_PASSWORD and JWT_SECRET
   npm install
   npm run dev            # http://localhost:5000
   ```
3. In a second terminal, start the frontend:
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev            # http://localhost:5173
   ```

On Windows Command Prompt, use `copy` instead of `cp`.

## Environment variables
| Variable | Purpose |
|---|---|
| `PORT` | Backend port |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | MySQL connection |
| `JWT_SECRET` | Required; use a long random value |
| `JWT_EXPIRES_IN` | Token lifetime (default `1d`) |
| `LOG_LEVEL` | Pino log level (default `info`) |
| `VITE_API_URL` | Backend URL used by the frontend |

## API
| Method | Path | Auth |
|---|---|---|
| GET | `/health` | No |
| POST | `/api/auth/signup`, `/api/auth/login`, `/api/auth/logout` | No |
| GET | `/api/auth/me` | Yes |
| GET, POST | `/api/notes` (`?search=` on GET) | Yes |
| GET, PUT, DELETE | `/api/notes/:id` | Yes |

Send the token as `Authorization: Bearer <token>`.

## Tests and analysis
```bash
cd backend && npm test && npm run coverage
cd frontend && npm test -- --coverage
sonar-scanner   # from the project root, with your SonarQube server configured
```

## Project structure
```
backend/   src (routes, controllers, services, repositories, middleware), sql, test
frontend/  src (pages, components, context, services, styles, __tests__)
```

## Git workflow
Work on `feature/*` branches and merge them into `develop`, then `main`.

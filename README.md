# StudyHub

StudyHub is a web app for students. You add your courses and assessments. The app shows your grades and GPA. It also shows your deadlines and tracks how many hours you study each week.

- Author: Yakup Eren Güldaş (ID 230408047)
- GitHub: https://github.com/ErenGlds/StudyHub
- Course: Web Programming 2026 final project (solo)

## Features

- Register and login with bcrypt password hashing and JWT sessions
- Create, edit and delete courses with search and a semester filter
- Assessments of five types: quiz, assignment, midterm, project and final
- The total weight of a course cannot go over 100%
- Current grade with letter and points for each course
- Target calculator that shows the score you need on the remaining work
- GPA for each semester and a cumulative GPA
- What-if tool to try letter grades and see the new GPA
- Deadline calendar with filters that stay in the URL
- Dashboard with GPA, course count, deadlines in the next 7 days and a weekly study chart
- Study log with a weekly chart and hours for each course
- Light and dark theme, loading and error and empty states, form checks and a 404 page

## Tech stack

| Part   | Technology                                   |
| ------ | -------------------------------------------- |
| Client | React, Vite, react-router, Zustand, Recharts |
| Server | Node.js, Express 5, better-sqlite3 (SQLite)  |
| Auth   | bcrypt (cost 12), jsonwebtoken (HS256)       |
| Tests  | Vitest                                       |

## Project structure

```
StudyHub/
  server/
    server.js            app start, middleware and routes
    db.js                SQLite connection and tables
    grading.js           grade, letter, GPA and target calculations
    gpaScale.js          letter grade scale
    validate.js          request checks
    mappers.js           database rows to JSON and ownership helpers
    dates.js             date helpers
    middleware/auth.js   JWT signing and login check
    routes/              auth, courses, assessments, gpa, deadlines, studySessions, stats
    *.test.js            Vitest tests
    .env.example
  client/
    src/
      api/               fetch helper and API functions
      auth/              AuthContext, provider and session storage
      components/        reusable UI parts
      hooks/             useFetch and useLocalStorage
      pages/             route pages
      store/             Zustand what-if store
      utils/             date and grade scale helpers
    .env.example
```

## Setup and run

You need Node.js 22 LTS. Newer non-LTS versions of Node may have no ready-made files for better-sqlite3. Then npm tries to build it and asks for Visual Studio. If you see that error install the LTS version of Node.

### 1. Server

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Make a random secret and put it in `.env` as `JWT_SECRET`. It must have at least 32 characters. The server does not start without it.

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start the server:

```powershell
npm start
```

The server runs at `http://localhost:3000`. The SQLite file is created by itself at the path in `DATABASE_FILE`.

| Variable         | Value in `.env.example` | Meaning                                    |
| ---------------- | ----------------------- | ------------------------------------------ |
| `PORT`           | `3000`                  | Server port                                |
| `CLIENT_ORIGIN`  | `http://localhost:5173` | Address allowed by CORS                    |
| `JWT_SECRET`     | placeholder             | Secret for signing tokens (32+ characters) |
| `JWT_EXPIRES_IN` | `2h`                    | How long a token lives                     |
| `DATABASE_FILE`  | `./data/studyhub.db`    | SQLite file path                           |

### 2. Client

Open a second terminal:

```powershell
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in the browser. The client talks to `http://localhost:3000` by default. To change this copy `client/.env.example` to `client/.env` and edit `VITE_API_URL`.

### 3. Tests and lint

```powershell
cd server
npm test

cd ../client
npm run lint
```

## Grading rules

- The current grade uses only graded assessments. Each score is turned into a percent and multiplied by its weight. The sum is divided by the graded weight.
- The needed score is (target - earned points) / remaining weight x 100. The result is one of three states: possible, reached or unreachable.
- GPA is the average of course points weighted by credits. Only courses with at least one graded assessment count.

| Grade        | Letter | Points |
| ------------ | ------ | ------ |
| 90 and above | AA     | 4.0    |
| 80 to 89     | BA     | 3.5    |
| 75 to 79     | BB     | 3.0    |
| 70 to 74     | CB     | 2.5    |
| 60 to 69     | CC     | 2.0    |
| 55 to 59     | DC     | 1.5    |
| 50 to 54     | DD     | 1.0    |
| 40 to 49     | FD     | 0.5    |
| below 40     | FF     | 0      |

## API overview

Every endpoint needs an `Authorization: Bearer <token>` header except register and login. Every query is filtered by the logged in user. A user can only see their own data.

| Method and path                     | Description                                                    |
| ----------------------------------- | -------------------------------------------------------------- |
| `POST /api/auth/register`           | Create an account and get a token                              |
| `POST /api/auth/login`              | Login and get a token                                          |
| `GET /api/auth/me`                  | Current user                                                   |
| `GET /api/courses`                  | List courses with grade summary (`?semester=&q=`)              |
| `POST /api/courses`                 | Create a course                                                |
| `GET /api/courses/:id`              | Course detail with assessments, summary and target calculation |
| `PUT /api/courses/:id`              | Update a course                                                |
| `DELETE /api/courses/:id`           | Delete a course                                                |
| `GET /api/courses/:id/assessments`  | List assessments of a course                                   |
| `POST /api/courses/:id/assessments` | Create an assessment                                           |
| `PUT /api/assessments/:id`          | Update an assessment                                           |
| `DELETE /api/assessments/:id`       | Delete an assessment                                           |
| `GET /api/gpa`                      | Scale, cumulative GPA and GPA for each semester                |
| `GET /api/deadlines`                | Deadlines (`?course=&type=&status=&from=&to=`)                 |
| `GET /api/study-sessions`           | Study sessions (`?course=&from=&to=`)                          |
| `POST /api/study-sessions`          | Add a study session                                            |
| `DELETE /api/study-sessions/:id`    | Delete a study session                                         |
| `GET /api/stats/workload`           | Weekly study totals (`?week=YYYY-MM-DD`)                       |
| `GET /api/health`                   | Health check                                                   |

## Security notes

- Passwords are hashed with bcrypt (cost 12). A password can have at most 72 bytes.
- Tokens use HS256 and the algorithm is fixed when a token is checked.
- The server stops if `JWT_SECRET` has fewer than 32 characters.
- Login gives the same error for a wrong email and a wrong password. It also checks a fake hash for unknown emails. This makes timing attacks harder.
- All SQL uses prepared statements.
- `.env` and database files are in `.gitignore` and are never committed.

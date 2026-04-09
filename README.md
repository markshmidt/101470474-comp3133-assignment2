# 101470474 — COMP3133 Assignment 2

Full-stack employee management: **Angular** frontend, **GraphQL** API (Apollo Server), **MongoDB**. Auth, employee CRUD, search, and profile photos.

**Recommended way to run everything:** [Docker Compose](https://docs.docker.com/compose/) from the repository root.

---

## Prerequisites (Docker Compose)

- **Docker** (Engine)
- **Docker Compose** v2 (`docker compose` CLI)

You do **not** need Node.js or MongoDB installed on the host; the stack runs inside containers.

Install help:

- Ubuntu: use Docker’s official docs or `apt install docker.io` plus a [Compose plugin/binary](https://docs.docker.com/compose/install/linux/) if `docker compose` is missing.
- Confirm: `docker compose version`

---

## Run the app with Docker Compose

### 1. Clone and enter the repo

```bash
git clone <your-repo-url>
cd 101470474-comp3133-assignment2
```

### 2. Start all services (build images if needed)

Foreground (logs in the terminal):

```bash
docker compose up --build
```

Detached (background):

```bash
docker compose up --build -d
```

First build can take several minutes (npm install + Angular tooling).

### 3. Open the app

| What | URL |
| ---- | --- |
| **Frontend (Angular)** | http://localhost:4200 |
| **GraphQL API** | http://localhost:4000 — use the path your client expects (default in this project: `/graphql`) |
| **MongoDB** | `localhost:27017` (for GUI clients such as Compass; optional) |

1. **Sign up** a user, or use seeded demo credentials (see [Demo data](#demo-data-seed-with-docker-compose)).
2. **Log in** → **Employees** list, add/edit/view/delete, search by department or position.

### 4. Stop the stack

```bash
docker compose down
```

Remove volumes as well (wipes MongoDB data):

```bash
docker compose down -v
```

### 5. Useful commands

| Task | Command |
| ---- | -------- |
| See logs (all services) | `docker compose logs -f` |
| Logs for one service | `docker compose logs -f frontend` or `backend` or `mongo` |
| Rebuild after code changes | `docker compose up --build` |
| Container status | `docker compose ps` |

---

## What `docker compose` starts

Defined in `docker-compose.yml`:

| Service | Role |
| ------- | ---- |
| **mongo** | MongoDB 7, data in a named volume `mongo_data` |
| **backend** | Node + Apollo GraphQL, talks to `mongo` on the Docker network |
| **frontend** | Angular dev server (`ng serve`) on port 4200 |

Default backend environment inside Compose:

- `MONGODB_URI=mongodb://mongo:27017/comp3133_a2`
- `JWT_SECRET` — set in `docker-compose.yml` (change for anything beyond local dev)

To use your own secrets, edit `docker-compose.yml` or add an `env_file` / variable substitution as you prefer.

Optional backend variable (comma-separated origins):

- `CORS_ORIGINS` — only needed if the browser uses a different origin than the API (see `backend/src/index.js`).

---

## Demo data (seed) with Docker Compose

After containers are **up** and the backend is healthy:

```bash
docker compose exec backend node src/seed-demo-employees.mjs --count=80
```

Flags:

- `--count=N` — number of employees (1–500, default 60)
- `--clear` — delete all employees, then insert
- `--no-demo-user` — do not create the demo login

If the script created the demo user:

- **Username:** `abcd`
- **Password:** `abcd1234`

---

## Optional: production-style frontend in Compose

For a lighter frontend (static build + nginx instead of `ng serve`), an override file is included:

```bash
GRAPHQL_URL='http://localhost:4000/graphql' \
  docker compose -f docker-compose.yml -f docker-compose.vps.yml up --build -d
```

Adjust `GRAPHQL_URL` to whatever URL the **browser** must use to reach the API. The override also binds Mongo/API/frontend ports to **127.0.0.1** only (see `docker-compose.vps.yml`).

---

## Project structure

```
├── docker-compose.yml          # Default: mongo + backend + dev frontend
├── docker-compose.vps.yml      # Optional override (nginx static frontend, loopback binds)
├── backend/
│   ├── Dockerfile
│   └── src/                    # Apollo API, Mongoose models, seed script
└── frontend/
    ├── Dockerfile              # Dev server image
    ├── Dockerfile.prod         # Used by docker-compose.vps.yml
    └── src/
```

---

## Running without Docker (optional)

If you develop without Compose:

1. Install **Node.js 20+** and **MongoDB** locally.
2. **Backend:** `cd backend && npm install && npm start`  
   Set `MONGODB_URI`, `JWT_SECRET`; optional `CORS_ORIGINS`.
3. **Frontend:** `cd frontend && npm install && npx ng serve`  
   GraphQL URL: `frontend/src/environments/environment.development.ts` (default `http://localhost:4000/graphql`).

---

## Features

- Login / signup (JWT in `localStorage`), logout  
- Route guards (auth + guest)  
- Employee table, CRUD, details, profile photo (upload or URL)  
- Search by department and/or designation  
- Bootstrap + Angular Material theming  

---

## GraphQL

**Public:** `signup`, `login`  

**With `Authorization: Bearer <token>`:**  
`getAllEmployees`, `searchEmployeeById`, `searchEmployeeByDepartmentOrPosition`, `addEmployee`, `updateEmployee`, `deleteEmployee`


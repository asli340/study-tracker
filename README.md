# Study Tracker

A full-stack containerized study management application built with **Express 5**, **Mongoose 8**, **React 19**, **Vite**, **MongoDB 7**, and **nginx**.

## Architecture Overview

* **Database (`mongo`):** Official `mongo:7` container with root authentication enabled via environment variables, persistent storage mounted at `mongo_data:/data/db`, and a `mongosh` healthcheck. Not exposed to the host network.
* **Backend API (`server`):** Node.js 22 (Alpine) running as the unprivileged `node` user (`USER node`). Uses ES Modules, centralized configuration (`server/config.js`), modular `express.Router` routes, custom `HttpError` classes, a four-parameter central error handler, and Mongoose schema/query validation. Not exposed to the host network.
* **Frontend & Reverse Proxy (`nginx`):** Multi-stage Docker build compiling the React 19 + Vite client into static assets served by `nginx:1.27-alpine` on host port `8080`. Proxies `/api/` requests to `http://server:3000` and serves `/index.html` via `try_files` for client-side React Router routes.

## Quick Start (Docker Compose)

1. Copy the environment template and set database credentials:
```bash
cp .env.example .env
```
   Edit `.env`:
```env
MONGO_INITDB_ROOT_USERNAME=studyadmin
MONGO_INITDB_ROOT_PASSWORD=StudyPass2026Secure
```
2. Build and start all services:
```bash
docker compose up -d --build
```
3. Populate initial sample data (safe to run multiple times):
```bash
docker compose exec server node seed.js
```
4. Open `http://localhost:8080` in your browser.

## Environment Variables

| Variable | Where Used | Description |
| :--- | :--- | :--- |
| `MONGO_INITDB_ROOT_USERNAME` | `.env` / `compose.yaml` | MongoDB root administrator username |
| `MONGO_INITDB_ROOT_PASSWORD` | `.env` / `compose.yaml` | MongoDB root administrator password |
| `MONGODB_URI` | `server/config.js` | Authenticated MongoDB connection string (`authSource=admin`) |
| `PORT` | `server/config.js` | Express HTTP port inside the container (`3000`) |
| `NODE_ENV` | `server/config.js` | Runtime environment (`development` or `production`) |

## Verification Evidence

### 1. Service Health & Port Isolation (`docker compose ps`)
Only `nginx` binds host port `8080`; `mongo` and `server` remain isolated on the internal Docker bridge network:
```text
NAME                     IMAGE                  COMMAND                  SERVICE   STATUS
study-tracker-mongo-1    mongo:7                "docker-entrypoint.s…"   mongo     Up (healthy)   27017/tcp
study-tracker-nginx-1    study-tracker-nginx    "/docker-entrypoint.…"   nginx     Up             0.0.0.0:8080->80/tcp
study-tracker-server-1   study-tracker-server   "docker-entrypoint.s…"   server    Up             3000/tcp
```

### 2. Business Rule & Error Handling Verification
* **Referential Integrity (`409 Conflict` when deleting a course with existing tasks):**
```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":{"status":409,"message":"Cannot delete course while it still has tasks"}}
```
* **Invalid Query Parameter (`400 Bad Request` via central error handler):**
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":{"status":400,"message":"Invalid status filter"}}
```
* **SPA Deep-Link Refresh (`200 OK` HTML via nginx `try_files`):**
```http
HTTP/1.1 200 OK
Content-Type: text/html
```

### 3. Volume Persistence Across Stack Recreation
After `docker compose down && docker compose up -d`, previously created courses (`CS410`) and seeded courses (`DB204`, `OS301`, `WEB101`) persist intact from the `mongo_data` named volume.

## Design & Architecture Questions

1. **Why is MongoDB authentication mandatory even inside an internal Docker network?**
   Any compromised container or misconfigured proxy on the shared Docker bridge network can reach internal services by service name (`mongo:27017`). Requiring credentials (`authSource=admin`) enforces defense-in-depth so network reachability alone does not grant read/write database access.
2. **Why does `client/Dockerfile` use a multi-stage build?**
   The first stage (`node:22-alpine`) installs devDependencies (`vite`, `@vitejs/plugin-react`) to compile JSX into static bundles. The final stage (`nginx:1.27-alpine`) copies only `/app/dist` and `nginx.conf`, keeping the production image small and free of build tools and source files.
3. **Why is `try_files $uri $uri/ /index.html;` required in `nginx.conf`?**
   Client-side routes such as `/courses/:id` are handled in the browser by React Router and do not exist as physical files on disk. Without falling back to `/index.html`, refreshing the browser on a nested route causes nginx to return `404 Not Found`.
4. **How does the Express backend prevent cascading failures and inconsistent error shapes?**
   All routes validate inputs and throw structured `HttpError` instances (or pass Mongoose errors via `next(err)`). A single four-parameter error middleware formats every failure as `{ "error": { "status", "message", ... } }` and avoids leaking stack traces in production.

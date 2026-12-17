# FlowForge

FlowForge is a workflow orchestration platform (v0.2.0). This repository is an npm/Turborepo monorepo containing a NestJS API and a Next.js web app with authentication and a dashboard shell. Workflow modules (workflows, executions, organizations, settings) are static preview pages and not implemented yet.

## Tech stack

- **Monorepo:** npm workspaces + Turborepo, TypeScript 5.9 (strict), Node.js 22.13+
- **API:** NestJS, TypeORM, PostgreSQL (`pg`), `class-validator`, Swagger
- **Web:** Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui-style components, Lucide
- **Tests:** Vitest, Playwright
- **Quality:** ESLint 9, Prettier 3
- **Auth:** JWT (`@nestjs/jwt`), scrypt password hashing, httpOnly cookie

## Local setup

Prerequisites: Node.js 22.13+, npm, local PostgreSQL.

```bash
npm install

psql -U postgres -c "CREATE USER flowforge WITH PASSWORD 'flowforge';"
psql -U postgres -c "CREATE DATABASE flowforge OWNER flowforge;"
psql -U postgres -c "CREATE DATABASE flowforge_test OWNER flowforge;"

cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

npm run db:migrate
npm run db:seed

npm run dev
```

- Web: http://localhost:3000
- API: http://localhost:4000/api
- Swagger UI: http://localhost:4000/docs (OpenAPI JSON at `/docs-json`)
- Demo login: `demo@flowforge.dev` / `FlowForgeDemo123!`

Use `npm run db:reset` to drop the schema, re-run migrations and seed.

### Environment variables

`apps/api/.env`:

| Variable             | Default                                                     | Purpose                              |
| -------------------- | ----------------------------------------------------------- | ------------------------------------ |
| `NODE_ENV`           | `development`                                               | Runtime mode                         |
| `PORT`               | `4000`                                                      | API port                             |
| `CORS_ORIGIN`        | `http://localhost:3000`                                     | Allowed browser origins              |
| `SWAGGER_PATH`       | `docs`                                                      | Swagger UI path                      |
| `DATABASE_URL`       | `postgresql://flowforge:flowforge@127.0.0.1:5432/flowforge` | PostgreSQL connection                |
| `JWT_SECRET`         | local development value                                     | Change in production                 |
| `JWT_EXPIRES_IN`     | `86400`                                                     | Token/cookie lifetime in seconds     |
| `COOKIE_SECURE`      | `false`                                                     | Set `true` over HTTPS                |
| `SEED_DEMO_NAME`     | `Demo Manager`                                              | Demo account name                    |
| `SEED_DEMO_EMAIL`    | `demo@flowforge.dev`                                        | Demo account email                   |
| `SEED_DEMO_PASSWORD` | `FlowForgeDemo123!`                                         | Demo account password                |

`apps/web`:

| Variable           | Default                 | Purpose                                                    |
| ------------------ | ----------------------- | ---------------------------------------------------------- |
| `API_INTERNAL_URL` | `http://127.0.0.1:4000` | Server-side API origin and `/api/*` rewrite target         |

## Scripts

| Command                    | Description                                                              |
| -------------------------- | ------------------------------------------------------------------------ |
| `npm run dev`              | Start API and web app in parallel                                        |
| `npm run dev:api`          | Start API only                                                           |
| `npm run dev:web`          | Start web app only                                                       |
| `npm run build`            | Build all workspaces                                                     |
| `npm run start:api`        | Build and start API                                                      |
| `npm run start:web`        | Build and start web app                                                  |
| `npm run db:migrate`       | Run pending migrations                                                   |
| `npm run db:revert`        | Revert latest migration                                                  |
| `npm run db:show`          | Show migration status                                                    |
| `npm run db:seed`          | Apply migrations and seed demo account (idempotent)                      |
| `npm run db:reset`         | Drop schema, migrate and seed                                            |
| `npm run lint`             | ESLint across workspaces and root files                                  |
| `npm run typecheck`        | TypeScript checks across workspaces                                      |
| `npm test`                 | API unit + integration tests                                             |
| `npm run test:unit`        | API unit tests only                                                      |
| `npm run test:integration` | API integration tests against PostgreSQL                                 |
| `npm run test:e2e`         | Playwright end-to-end tests                                              |
| `npm run format`           | Prettier write                                                           |
| `npm run format:check`     | Prettier check                                                           |
| `npm run clean`            | Remove build output                                                      |

Integration tests use `TEST_DATABASE_URL` or `postgresql://flowforge:flowforge@127.0.0.1:5432/flowforge_test` and apply migrations automatically. Playwright starts both apps if they are not already running.

## Architecture

```
flowforge/
├── apps/
│   ├── api/                  # NestJS API (routes under /api)
│   │   ├── src/
│   │   │   ├── auth/         # register/login/logout/me, JWT guard, cookies, DTOs
│   │   │   ├── users/        # User entity, service, response mapper
│   │   │   ├── seeds/        # demo-account seed and reset script
│   │   │   ├── health/       # /api/health with database check
│   │   │   ├── database/     # DatabaseModule, DataSource, migrations
│   │   │   ├── common/       # scrypt password utility, class-transformer helpers
│   │   │   ├── config/       # .env path resolution
│   │   │   ├── docs/         # Swagger error envelope DTO
│   │   │   └── app.setup.ts  # /api prefix, validation, CORS, Swagger
│   │   ├── test/             # Vitest integration tests
│   │   └── ...
│   └── web/                  # Next.js App Router frontend
│       ├── src/
│       │   ├── app/
│       │   │   ├── (app)/    # protected shell: dashboard + static module pages
│       │   │   ├── login/, register/
│       │   │   ├── page.tsx  # root redirect based on session
│       │   │   ├── not-found.tsx
│       │   │   └── globals.css
│       │   ├── components/   # AppShell, DashboardClient, ModulePreview, AuthForm, ui/
│       │   └── lib/          # API clients, types, formatting, constants
│       ├── e2e/              # Playwright specs
│       └── ...
├── playwright.config.ts
├── turbo.json
├── tsconfig.base.json
└── package.json
```

### Request flow

- Browser calls go to same-origin `/api/*` on Next.js, which rewrites to the API (`API_INTERNAL_URL`) via `apps/web/next.config.ts`. This keeps the httpOnly auth cookie on the web origin and avoids browser CORS.
- Protected server components call `/api/auth/me`, forwarding the incoming cookie, and redirect to `/login` on failure.
- Protected API endpoints accept either the `flowforge_token` cookie or `Authorization: Bearer <token>`. CORS is enabled for `CORS_ORIGIN` with credentials.

### Authentication

1. `POST /api/auth/register` normalizes email (trim + lowercase), enforces uniqueness (unique violation mapped to `409`), hashes password with scrypt, creates the user, signs a JWT (`sub`, `email`), sets the cookie and returns `{ accessToken, tokenType, user }`.
2. `POST /api/auth/login` verifies credentials; unknown emails are checked against a dummy hash, failures return `401 Invalid email or password`.
3. `JwtAuthGuard` reads a Bearer token or cookie, rejects malformed `Authorization` headers, verifies the JWT, validates `sub` as UUID, reloads the user from the database and attaches it via `@CurrentUser()`.
4. `POST /api/auth/logout` requires auth, clears the cookie (`Max-Age=0`) and returns `204`.

Cookie flags: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age=JWT_EXPIRES_IN`, `Secure` when `COOKIE_SECURE=true`.

### Data model

| Table   | Key columns                                                                                 | Notes                                     |
| ------- | ------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `users` | `id` (uuid PK), `name`, `email` (unique index), `password_hash`, `created_at`, `updated_at` | Email lowercase; password hash never serialized |

Schema is managed by TypeORM migrations (`apps/api/src/database/migrations/`); `synchronize` is disabled.

### Current web scope

Dashboard metrics, chart and activity are static preview data. The `/workflows`, `/executions`, `/organizations` and `/settings` routes are protected static pages under the `(app)` layout. Replacing them with real modules requires adding API endpoints and data loading while keeping the existing navigation/layout.

## API reference

Base URL: `http://localhost:4000/api` (or `http://localhost:3000/api` through the web app). Swagger UI is at `/docs`.

| Method | Path             | Auth     | Description                                                                                 |
| ------ | ---------------- | -------- | ------------------------------------------------------------------------------------------- |
| `GET`  | `/health`        | Public   | API + database health check                                                                 |
| `POST` | `/auth/register` | Public   | Register `{ name, email, password }` → `201 { accessToken, tokenType, user }` + cookie      |
| `POST` | `/auth/login`    | Public   | Login `{ email, password }` → `200 { accessToken, tokenType, user }` + cookie               |
| `POST` | `/auth/logout`   | Required | Clear auth cookie → `204`                                                                   |
| `GET`  | `/auth/me`       | Required | Current user → `200 { user }`                                                               |

Errors use `{ statusCode, message, error }`: `400` validation, `401` invalid credentials, `409` duplicate registration.

## Tests

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run test:e2e
```

- **Unit:** scrypt hashing/verification and JWT guard behaviour.
- **Integration:** auth flows, cookie/Bearer sessions, validation, seeding, health and OpenAPI paths against real PostgreSQL.
- **E2E:** protected routes, register/login/logout, demo login, dashboard and sidebar navigation.

## Limitations

- Workflow CRUD, visual designer, execution engine/persistence/monitoring, organizations and roles are not implemented.
- JWTs are stateless; logout clears the cookie but there is no server-side revocation list.
- No password reset, email verification, SSO, MFA or auth rate limiting yet.
- Default local config uses HTTP; set `COOKIE_SECURE=true` and a strong `JWT_SECRET` behind HTTPS in production.

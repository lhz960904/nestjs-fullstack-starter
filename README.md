# NestJS Fullstack Starter

Production-grade NestJS monorepo with end-to-end observability and Fly.io deployment.

## Stack

- **Frontend** — Vite + React 19 + Tailwind v4 + shadcn/ui + TanStack Router/Query + Zustand
- **Backend** — NestJS 11 + Drizzle ORM + Postgres
- **Shared** — zod schemas in `packages/shared-types` (single source of truth for API contracts)
- **Observability** — Sentry (errors + RUM + Replay) + nestjs-pino + Prometheus + OpenTelemetry, frontend ↔ backend traceId correlated
- **Tests** — Jest unit tests + Testcontainers e2e (real Postgres + Redis, no mocks)
- **Deploy** — Fly.io with persistent health checks and autoscaling
- **CI/CD** — GitHub Actions (lint + typecheck + unit + e2e + Trivy image scan)

## Quick Start

```bash
pnpm install
cp .env.example .env  # fill in values

# spin up Postgres + Redis + observability stack
docker compose -f infra/docker/docker-compose.yml up -d

pnpm db:push          # apply Drizzle schema
pnpm dev              # web @ 5173 · api @ 3000
```

| Service  | URL                    |
|----------|------------------------|
| Web      | http://localhost:5173  |
| API      | http://localhost:3000  |
| Grafana  | http://localhost:3001  |
| Prometheus | http://localhost:9090 |

## Health Probes

- `GET /health/liveness` — process alive (for Fly/K8s auto-restart)
- `GET /health/readiness` — deps healthy (database, redis) — for traffic routing

## Deploy to Fly.io

```bash
fly launch --copy-config --no-deploy
fly secrets set DATABASE_URL=... REDIS_URL=... SENTRY_DSN=... JWT_PRIVATE_KEY=... JWT_PUBLIC_KEY=...
fly deploy
```

## Architecture

See `docs/architecture.md` for the full design rationale.

## Module Boundary Rules

1. `modules/*` only depends on `common/` + `infrastructure/` + `packages/*`. No cross-module imports.
2. `infrastructure/` never imports from `modules/`.
3. `common/` never imports from any business module.

Violating these breaks replaceability and creates circular deps.

## License

MIT

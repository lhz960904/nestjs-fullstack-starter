# Architecture

> Full rationale lives in `~/Documents/wikis/wiki/topics/nestjs-fullstack-architecture.md`. This file is the in-repo summary.

## Top-Level Layout

```
nestjs-fullstack-starter/
├── apps/
│   ├── web/        # Vite + React 19 (Tailwind v4, shadcn/ui, TanStack Router/Query, Zustand)
│   └── api/        # NestJS 11 (Drizzle + Postgres + Redis + Pino + Prometheus + OTel)
├── packages/
│   └── shared-types/   # zod schemas — single source of truth for API contracts
├── infra/
│   ├── docker/         # local Postgres + Redis + Grafana/Tempo/Loki/Prometheus
│   ├── fly/            # fly.toml (Fly.io deploy)
│   └── prometheus/     # alerts.yml
└── .github/workflows/  # CI + Deploy
```

## apps/api Layout

```
src/
├── main.ts                  bootstrap (helmet, compression, ZodValidationPipe, ShutdownHooks)
├── instrument.ts            FIRST IMPORT — OTel + Sentry init
├── app.module.ts            assembly only, no business
├── common/                  cross-cutting (decorators, filters, guards, pipes)
├── config/                  zod env schema, fail-fast on startup
├── observability/           Pino + Prometheus + OTel + Sentry
├── infrastructure/          DB / Redis / external clients (business-agnostic)
└── modules/                 feature modules (auth, user, health)
```

## Module Boundary Rules

1. `modules/*` only depends on `common/` + `infrastructure/` + `packages/*`. No cross-module imports.
2. `infrastructure/` never imports from `modules/`.
3. `common/` never imports from any business module.

If you find yourself wanting to break these rules, the right answer is usually one of:
- extract shared code to `packages/`
- communicate via events (EventEmitter, BullMQ) instead of direct calls

## End-to-End Trace Correlation

Browser Sentry React SDK auto-injects `sentry-trace` + `baggage` headers on every `fetch`/`XHR`. NestJS Sentry SDK 8 (built on the OTel API) continues the trace, and Pino's `customProps` reads `trace.getActiveSpan()` so every log line carries the same `traceId`. One click in Sentry → end-to-end timeline across browser, API, downstream services.

## Health Probes

| Endpoint | Purpose | Probed by |
|---|---|---|
| `GET /health/liveness` | process alive | Fly.io / K8s auto-restart |
| `GET /health/readiness` | DB + Redis up | Fly.io traffic routing |

## NestJS 11 Watchpoints

- Express v5 wildcards must be named: `@Get('users/*splat')`.
- Lifecycle hook order REVERSED — close HTTP before DB.
- `instrument.ts` MUST be the very first import in `main.ts`, or auto-instrumentation misses NestFactory.
- Built-in JSON Logger has issues (msg/metadata split). Stick with nestjs-pino.

## Deploy

`fly.toml` configures Anycast IP, rolling deploy, persistent `/health/readiness` probe, and autoscaling by concurrency. See `docs/runbook.md` for the launch checklist.

# Runbook

## Pre-Launch Checklist

- [ ] `apps/api/src/instrument.ts` is the first import in `main.ts`
- [ ] zod env schema validates required vars (fail-fast)
- [ ] `ValidationPipe` + `AllExceptionsFilter` registered globally
- [ ] nestjs-pino with redact + traceId customProps
- [ ] OTel SDK with 10% sampling + BatchSpanProcessor
- [ ] Sentry `setupNestErrorHandler` + isolation scope for background tasks
- [ ] `/metrics` (Prometheus) + `/health/{liveness,readiness}` (Terminus)
- [ ] `enableShutdownHooks()` + Docker `tini` ENTRYPOINT
- [ ] Fly.io `[[services.http_checks]]` points at `/health/readiness`
- [ ] CI runs lint + typecheck + unit + Testcontainers e2e + Trivy scan
- [ ] External uptime monitor configured (Better Stack / UptimeRobot)

## First Deploy to Fly.io

```bash
fly launch --copy-config --no-deploy
fly secrets set \
  DATABASE_URL=postgresql://... \
  REDIS_URL=redis://... \
  JWT_PRIVATE_KEY="$(cat private.pem)" \
  JWT_PUBLIC_KEY="$(cat public.pem)" \
  SENTRY_DSN=https://... \
  OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.grafana.net \
  OTEL_EXPORTER_OTLP_HEADERS_AUTH="<base64 user:token>"
fly deploy
```

## Generating JWT RS256 Keys

```bash
openssl genrsa -out private.pem 4096
openssl rsa -in private.pem -pubout -out public.pem
```

Inject as multiline secrets:
```bash
fly secrets set JWT_PRIVATE_KEY="$(cat private.pem)"
fly secrets set JWT_PUBLIC_KEY="$(cat public.pem)"
```

## Rollback

```bash
fly releases               # list recent releases
fly deploy --image registry.fly.io/<app>:<sha>
```

## Common Failures

| Symptom | Likely Cause | Fix |
|---|---|---|
| `/health/readiness` 503 | DB / Redis unreachable | Check `fly secrets list`, network egress |
| OTel traces empty | `instrument.ts` not first import | Inspect `main.ts` order |
| Logs missing `traceId` | OTel SDK not started before request | Confirm `OTEL_EXPORTER_OTLP_ENDPOINT` is set |
| 502 right after deploy | `enableShutdownHooks()` missing | Check graceful shutdown order |
| Pre-flight CORS fail | `CORS_ORIGINS` env not set | `fly secrets set CORS_ORIGINS=https://web.example.com` |

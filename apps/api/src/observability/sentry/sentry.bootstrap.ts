import * as Sentry from '@sentry/nestjs';
import { nodeProfilingIntegration } from '@sentry/profiling-node';

if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
    release: process.env.RELEASE_VERSION,
    tracesSampleRate: Number(process.env.OTEL_TRACES_SAMPLER_RATIO ?? '0.1'),
    profilesSampleRate: 0.1,
    integrations: [nodeProfilingIntegration()],
  });
}

import { Module } from '@nestjs/common';
import { LoggerModule as PinoLoggerModule } from 'nestjs-pino';
import { trace } from '@opentelemetry/api';
import { randomUUID } from 'node:crypto';

@Module({
  imports: [
    PinoLoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL ?? 'info',
        transport: process.env.NODE_ENV !== 'production'
          ? { target: 'pino-pretty', options: { colorize: true } }
          : undefined,
        genReqId: (req) => (req.headers['x-request-id'] as string) ?? randomUUID(),
        customProps: () => {
          const span = trace.getActiveSpan();
          const ctx = span?.spanContext();
          return ctx
            ? { traceId: ctx.traceId, spanId: ctx.spanId }
            : {};
        },
        redact: {
          paths: [
            'req.headers.authorization',
            'req.headers.cookie',
            'req.body.password',
            'req.body.token',
            '*.password',
            '*.token',
            '*.refreshToken',
          ],
          remove: true,
        },
      },
    }),
  ],
})
export class LoggerModule {}

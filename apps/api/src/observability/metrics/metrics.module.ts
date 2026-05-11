import { Module } from '@nestjs/common';
import { PrometheusModule } from '@willsoto/nestjs-prometheus';

@Module({
  imports: [
    PrometheusModule.register({
      defaultMetrics: { enabled: true },
      defaultLabels: {
        app: process.env.OTEL_SERVICE_NAME ?? 'api',
        env: process.env.NODE_ENV ?? 'development',
      },
      path: '/metrics',
    }),
  ],
})
export class MetricsModule {}

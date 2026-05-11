import { Module } from '@nestjs/common';
import { LoggerModule } from './logger/logger.module';
import { MetricsModule } from './metrics/metrics.module';

@Module({
  imports: [LoggerModule, MetricsModule],
  exports: [LoggerModule, MetricsModule],
})
export class ObservabilityModule {}

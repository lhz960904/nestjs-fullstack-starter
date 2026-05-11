import { Controller, Get, Inject } from '@nestjs/common';
import { HealthCheck, HealthCheckService } from '@nestjs/terminus';
import { sql } from 'drizzle-orm';
import Redis from 'ioredis';
import { Public } from '@/common/decorators/public.decorator';
import { DRIZZLE, DrizzleDb } from '@/infrastructure/database/database.module';
import { REDIS } from '@/infrastructure/redis/redis.module';

@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    @Inject(DRIZZLE) private readonly db: DrizzleDb,
    @Inject(REDIS) private readonly redis: Redis,
  ) {}

  @Public()
  @Get('liveness')
  @HealthCheck()
  liveness() {
    return this.health.check([]);
  }

  @Public()
  @Get('readiness')
  @HealthCheck()
  readiness() {
    return this.health.check([
      async () => {
        await this.db.execute(sql`SELECT 1`);
        return { database: { status: 'up' } };
      },
      async () => {
        const pong = await this.redis.ping();
        return { redis: { status: pong === 'PONG' ? 'up' : 'down' } };
      },
    ]);
  }
}

import { PostgreSqlContainer, StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { RedisContainer, StartedRedisContainer } from '@testcontainers/redis';

declare global {
  // eslint-disable-next-line no-var
  var __PG__: StartedPostgreSqlContainer;
  // eslint-disable-next-line no-var
  var __REDIS__: StartedRedisContainer;
}

beforeAll(async () => {
  globalThis.__PG__ = await new PostgreSqlContainer('postgres:16-alpine').start();
  globalThis.__REDIS__ = await new RedisContainer('redis:7-alpine').start();

  process.env.DATABASE_URL = globalThis.__PG__.getConnectionUri();
  process.env.REDIS_URL = `redis://${globalThis.__REDIS__.getHost()}:${globalThis.__REDIS__.getPort()}`;
}, 60_000);

afterAll(async () => {
  await globalThis.__PG__?.stop();
  await globalThis.__REDIS__?.stop();
}, 30_000);

import { Queue } from 'bullmq'
import IORedis from 'ioredis'

const globalForRedis = globalThis as unknown as { redisConnection?: IORedis }

export const redisConnection =
  globalForRedis.redisConnection ??
  new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
    maxRetriesPerRequest: null,
  })

if (process.env.NODE_ENV !== 'production') {
  globalForRedis.redisConnection = redisConnection
}

export const followupQueue = new Queue('followups', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: 100,
    removeOnFail: 500,
  },
})

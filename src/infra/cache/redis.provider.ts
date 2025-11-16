import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private client: RedisClientType;

  constructor() {
    const url = process.env.REDIS_URL || 'redis://localhost:6380';
    this.client = createClient({ url });
    // connect and log any connection error
    this.client.connect().catch((err) => console.error('Redis connection error', err));
  }

  /** Get a value from Redis. Returns string or null. */
  async get(key: string): Promise<string | null> {
    // client.get may have different typings in different versions; await then normalize.
    const raw = await this.client.get(key);
    if (raw === null) return null;
    // ensure we return a string (node-redis returns string|null for GET)
    if (typeof raw === 'string') return raw;
    // fallback: stringify non-string results
    return String(raw);
  }

  /** Set a value. Optionally set TTL in seconds. */
  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await this.client.setEx(key, ttlSeconds, value);
    } else {
      await this.client.set(key, value);
    }
  }

  /** Delete a single key. Returns number of keys removed. */
  async del(key: string): Promise<number> {
    return this.client.del(key);
  }

 
  async delByPattern(pattern: string): Promise<void> {
    // scanIterator yields each matching key (string). We coerce with String(...) to satisfy TS.
    const iter = this.client.scanIterator({ MATCH: pattern });
    // use a pipeline; node-redis v4 typing for multi() can be awkward so use `any` here.
    const pipeline: any = this.client.multi();
    let count = 0;

    for await (const k of iter) {
      // k may be string or Buffer or other; coerce to string safely
      const keyStr = String(k);
      pipeline.del(keyStr);
      count += 1;

      // execute pipeline in batches to avoid too large multi
      if (count % 100 === 0) {
        // pipeline.exec may return results; we ignore them here
        // await to ensure operations are flushed periodically
        await pipeline.exec();
      }
    }

    // final exec to flush remaining operations; if none were queued exec() resolves to null
    try {
      await pipeline.exec();
    } catch (err) {
      // log but don't throw – cache invalidation should not break main flow
      console.error('Error executing Redis pipeline during delByPattern', err);
    }
  }

  async onModuleDestroy() {
    try {
      await this.client.quit();
    } catch {
      await this.client.disconnect();
    }
  }
}

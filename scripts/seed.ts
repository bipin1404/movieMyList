// scripts/seed.ts
import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import { createClient } from 'redis';
import { MovieSchema } from '../src/modules/content/schemas/movie.schema';
import { TVShowSchema } from '../src/modules/content/schemas/tvshow.schema';
import { MyListItemSchema } from '../src/modules/mylist/schemas/mylist-item.schema';

dotenv.config();

async function main() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://mongo:27017/mylist_db';
  console.log('Connecting to Mongo:', mongoUri);
  await mongoose.connect(mongoUri, { autoIndex: true });
  const Movie = mongoose.model('Movie', MovieSchema);
  const TVShow = mongoose.model('TVShow', TVShowSchema);
  const MyListItem = mongoose.model('MyListItem', MyListItemSchema);

  // Clean previous seed (optional)
//   await Promise.all([
//     Movie.deleteMany({}),
//     TVShow.deleteMany({}),
//     MyListItem.deleteMany({})
//   ]);

  // Create sample content
  const movies = [
    { id: 'movie-1', title: 'Movie 1', description: 'Sample movie 1' },
    { id: 'movie-2', title: 'Movie 2', description: 'Sample movie 2' }
  ];
  const shows = [
    { id: 'tv-1', title: 'Show 1', description: 'Sample show 1' }
  ];

  await Movie.create(movies);
  await TVShow.create(shows);

  // Create sample mylist items for test users
  const seedItems = [
    { userId: 'test-user-1', contentId: 'movie-1', contentType: 'movie', title: 'Movie 1', addedAt: new Date() },
    { userId: 'test-user-1', contentId: 'tv-1', contentType: 'tvshow', title: 'Show 1', addedAt: new Date() }
  ];
  await MyListItem.create(seedItems);

  console.log('Seed inserted: movies, shows, mylist items.');

  // Clear Redis cache for affected users so API returns fresh data
  const redisUrl = process.env.REDIS_URL || 'redis://redis:6379';
  console.log('Connecting to Redis:', redisUrl);
  const redis = createClient({ url: redisUrl });
  await redis.connect();

  try {
    for (const u of ['test-user-1']) {
      const pattern = `mylist:${u}:*`;
      console.log('Clearing cache pattern:', pattern);
      // Use SCAN to delete matching keys
      for await (const key of redis.scanIterator({ MATCH: pattern })) {
        await redis.del(String(key));
      }
    }
    console.log('Redis cache cleared for seeded users.');
  } catch (err) {
    console.error('Error clearing redis keys:', err);
  } finally {
    await redis.disconnect();
  }

  await mongoose.disconnect();
  console.log('Seed complete');
}

main().catch((err) => {
  console.error('Seed error', err);
  process.exit(1);
});

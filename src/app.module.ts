import { Module, MiddlewareConsumer } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MyListModule } from './modules/mylist/mylist.module';
import { RedisService } from './infra/cache/redis.provider';
import { UserMiddleware } from './common/middleware/user.middleware'
import { MongooseConnectionProvider } from './infra/database/mongoose.provider'

import * as dotenv from 'dotenv';
dotenv.config();

@Module({
  imports: [
    // Keep the canonical NestJS Mongoose integration for model registration
    MongooseModule.forRoot(process.env.MONGO_URI || 'mongodb://localhost:27017/mylist_db'),
    MyListModule,
    //HealthModule,
  ],
  // Provide Redis only (no custom mongoose provider)
  providers: [RedisService],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(UserMiddleware).forRoutes('*');
  }
}

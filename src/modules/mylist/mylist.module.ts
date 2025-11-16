import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MyListController } from './mylist.controller';
import { MyListService } from './mylist.service';
import { MyListItem, MyListItemSchema } from './schemas/mylist-item.schema';
import { RedisService } from '../../infra/cache/redis.provider';

@Module({
  imports: [MongooseModule.forFeature([{ name: MyListItem.name, schema: MyListItemSchema }])],
  controllers: [MyListController],
  providers: [MyListService, RedisService]
})
export class MyListModule {}

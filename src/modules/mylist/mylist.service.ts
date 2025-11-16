import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MyListItem, MyListItemDocument } from './schemas/mylist-item.schema';
import { RedisService } from '../../infra/cache/redis.provider';

@Injectable()
export class MyListService {
  constructor(
    @InjectModel(MyListItem.name) private myListModel: Model<MyListItemDocument>,
    private readonly redisService: RedisService
  ) {}

  private cacheKey(userId: string, page: number, limit: number) {
    return `mylist:${userId}:${page}:${limit}`;
  }

  async addItem(
    userId: string,
    dto: { contentId: string; contentType: string; title?: string; posterUrl?: string }
  ) {
    try {
      const item = new this.myListModel({ userId, ...dto, addedAt: new Date() });
      await item.save();
      console.log('Movie listed successfully, Movie db saved details are :- ',item)
      await this.redisService.delByPattern(`mylist:${userId}:*`);
      return item.toObject();
    } catch (e: any) {
      if (e.code === 11000) throw new ConflictException('Item already in list');
      throw e;
    }
  }

  async removeItem(userId: string, contentId: string) {
    const res = await this.myListModel.findOneAndDelete({ userId, contentId }).lean().exec();
    if (!res) throw new NotFoundException('Item not found');
    await this.redisService.delByPattern(`mylist:${userId}:*`)
    console.log('Listed Movie removed successfully')
    return res;
  }

  async listItems(userId: string, page = 1, limit = 20) {
    const key = this.cacheKey(userId, page, limit);
    const cached = await this.redisService.get(key); // typed as string | null
    if (cached) {
      // cached is narrowed to string here
      console.log('Movie data found in cached')
      return JSON.parse(cached);
    }

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.myListModel.find({ userId }).sort({ addedAt: -1 }).skip(skip).limit(limit).lean().exec(),
      this.myListModel.countDocuments({ userId }).exec()
    ]);

    const result = { items, page, limit, total }
    console.log('Movie Data not in cached, fetchedfrom db')
    await this.redisService.set(key, JSON.stringify(result), 60); // 60s TTL
    return result;
  }
}

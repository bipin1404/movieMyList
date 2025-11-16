import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type MyListItemDocument = MyListItem & Document;

@Schema({ timestamps: true })
export class MyListItem {
  @Prop({ required: true, index: true })
  userId: string;

  @Prop({ required: true })
  contentId: string;

  @Prop({ required: true, enum: ['movie', 'tvshow'] })
  contentType: 'movie' | 'tvshow';

  @Prop({ default: Date.now })
  addedAt: Date;

  @Prop()
  title?: string;

  @Prop()
  posterUrl?: string;
}

export const MyListItemSchema = SchemaFactory.createForClass(MyListItem);
MyListItemSchema.index({ userId: 1, addedAt: -1 });
MyListItemSchema.index({ userId: 1, contentId: 1 }, { unique: true });

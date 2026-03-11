import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Schema as MongooseSchema } from 'mongoose';
import { User } from 'src/users/schemas/user.schema';

export type ServiceDocument = Service & Document;

@Schema({ timestamps: true })
export class Service {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ type: [String], required: true })
  categories: string[];

  @Prop({ enum: ['from', 'fixed', 'hourly'], required: true })
  priceType: 'from' | 'fixed' | 'hourly';

  @Prop({ required: true })
  price: number;

  @Prop({ enum: ['public', 'private'], required: true, default: 'public' })
  privacy: 'public' | 'private';

  @Prop({ type: String, default: null })
  coverImage: string | null;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  createdBy: mongoose.Types.ObjectId;

  @Prop({ enum: ['active', 'paused', 'archived'], default: 'active' })
  status: 'active' | 'paused' | 'archived';
}

export const ServiceSchema = SchemaFactory.createForClass(Service);

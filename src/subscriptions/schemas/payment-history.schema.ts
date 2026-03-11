import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { User } from '../../users/schemas/user.schema';
import { PaymentStatus } from '../enums/subscription.enum';

export type PaymentHistoryDocument = PaymentHistory & Document;

@Schema({ timestamps: true })
export class PaymentHistory {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  user: User;

  @Prop({ required: true })
  stripePaymentIntentId: string;

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  currency: string;

  @Prop({ required: true, enum: PaymentStatus })
  status: PaymentStatus;

  @Prop()
  paymentMethod?: string;

  @Prop()
  receiptUrl?: string;

  @Prop()
  failureMessage?: string;
}

export const PaymentHistorySchema = SchemaFactory.createForClass(PaymentHistory);

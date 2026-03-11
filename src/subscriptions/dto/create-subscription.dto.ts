import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { SubscriptionPlan } from '../enums/subscription.enum';

export class CreateSubscriptionDto {
  @IsEnum(SubscriptionPlan)
  @IsNotEmpty()
  plan: SubscriptionPlan;

  @IsString()
  @IsNotEmpty()
  paymentMethodId: string;
}

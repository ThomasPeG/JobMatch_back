import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  private stripe: Stripe;

  constructor(private configService: ConfigService) {
    const secretKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (!secretKey) {
      throw new Error('STRIPE_SECRET_KEY not defined');
    }
    this.stripe = new Stripe(secretKey, {
      apiVersion: '2025-01-27.acacia' as any, // Force version compatibility or update library
    });
  }

  public getStripeInstance(): Stripe {
    return this.stripe;
  }
}

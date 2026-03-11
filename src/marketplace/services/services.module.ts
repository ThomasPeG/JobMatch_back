import { Module } from '@nestjs/common';
import { ServicesController } from './services.controller';
import { ServicesService } from './services.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Service, ServiceSchema } from './schemas/service.schema';
import { UsersModule } from 'src/users/users.module';

import { CloudinaryModule } from '../../cloudinary/cloudinary.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Service.name, schema: ServiceSchema }]),
    UsersModule,
    CloudinaryModule,
  ],
  controllers: [ServicesController],
  providers: [ServicesService]
})
export class ServicesModule {}

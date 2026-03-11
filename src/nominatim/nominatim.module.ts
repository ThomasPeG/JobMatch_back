import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { NominatimService } from './nominatim.service';
import { NominatimController } from './nominatim.controller';

@Module({
  imports: [HttpModule],
  providers: [NominatimService],
  controllers: [NominatimController],
})
export class NominatimModule {}

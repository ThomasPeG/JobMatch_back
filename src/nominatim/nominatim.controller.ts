import { Controller, Get, Query } from '@nestjs/common';
import { NominatimService } from './nominatim.service';

@Controller('nominatim')
export class NominatimController {
  constructor(private readonly nominatimService: NominatimService) {}

  @Get('search')
  search(@Query('q') query: string) {
    return this.nominatimService.search(query);
  }

  @Get('reverse')
  reverse(@Query('lat') lat: number, @Query('lon') lon: number) {
    return this.nominatimService.reverse(lat, lon);
  }
}

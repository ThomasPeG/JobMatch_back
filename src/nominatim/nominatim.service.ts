import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class NominatimService {
  constructor(private readonly httpService: HttpService) {}

  async search(query: string) {
  try {
    const url = 'https://nominatim.openstreetmap.org/search';
    const params = {
      q: query,
      format: 'json',
      addressdetails: 1,
      limit: 5,
    };

    const { data } = await firstValueFrom(
      this.httpService.get(url, {
        params,
        headers: {
          'User-Agent': 'JobMatch/1.0 (tomapego16@gmail.com)',
          'accept-language': 'en',
        },
      }),
    );

    return data;
  } catch (error) {
    console.error('Nominatim error:', error);
    throw new Error('Error fetching location data');
  }
}


  async reverse(lat: number, lon: number) {
  try {
    const url = 'https://nominatim.openstreetmap.org/reverse';
    const params = {
      lat,
      lon,
      format: 'json',
      addressdetails: 1,
    };

    const { data } = await firstValueFrom(
      this.httpService.get(url, {
        params,
        headers: {
          'User-Agent': 'JobMatch/1.0 (tomapego16@gmail.com)',
          'accept-language': 'en',
        },
      }),
    );

    return data;
  } catch (error) {
    console.error('Nominatim reverse error:', error);
    throw new Error('Error fetching reverse geocoding data');
  }
}

}

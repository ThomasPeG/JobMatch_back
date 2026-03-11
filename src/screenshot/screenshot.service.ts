import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ScreenshotResult } from './interfaces/screenshot-result.interface';

@Injectable()
export class ScreenshotService {
  private readonly accessKey: string;
  private readonly apiUrl = 'https://api.apiflash.com/v1/urltoimage';

  constructor(private readonly configService: ConfigService) {
    this.accessKey = this.configService.get<string>('APIFLASH_ACCESS_KEY') || 'APIFLASH_ACCESS_KEY_DEFAULT';
    if (!this.accessKey) {
      throw new InternalServerErrorException(
        'La clave de acceso para el servicio de screenshots no está configurada.',
      );
    }
  }

  /**
   * Genera una URL de captura de pantalla para la URL proporcionada.
   * @param originalUrl La URL de la cual tomar la captura.
   * @returns Un objeto con la URL de la imagen y la URL original.
   */
  create(originalUrl: string): ScreenshotResult {
    // Construir la URL de la API con los parámetros requeridos
    const params = new URLSearchParams({
      access_key: this.accessKey,
      url: originalUrl, // No es necesario encodeURIComponent, URLSearchParams lo hace
      width: '1200',
      full_page: 'false',
      format: 'png',
    });

    const imageUrl = `${this.apiUrl}?${params.toString()}`;

    // La API de ApiFlash devuelve la imagen directamente en la respuesta.
    // Por lo tanto, la URL construida es la URL de la imagen final.
    // El cliente (iOS/Android) puede usar esta URL directamente en un componente de imagen.
    return {
      imageUrl,
      originalUrl,
    };
  }
}

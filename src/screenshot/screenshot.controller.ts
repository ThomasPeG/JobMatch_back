import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ScreenshotService } from './screenshot.service';
import { CreateScreenshotDto } from './dto/create-screenshot.dto';
import type { ScreenshotResult } from './interfaces/screenshot-result.interface';

@Controller('screenshot')
export class ScreenshotController {
  constructor(private readonly screenshotService: ScreenshotService) {}

  /**
   * Crea una captura de pantalla de una URL.
   * @param createScreenshotDto El DTO que contiene la URL.
   * @returns El objeto con la URL de la imagen generada.
   */
  @Post()
  @HttpCode(HttpStatus.OK) // Usamos POST pero devolvemos 200 OK en lugar de 201 Created
  create(
    @Body() createScreenshotDto: CreateScreenshotDto,
  ): ScreenshotResult {
    return this.screenshotService.create(createScreenshotDto.url);
  }
}

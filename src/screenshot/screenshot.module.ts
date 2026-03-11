import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ScreenshotController } from './screenshot.controller';
import { ScreenshotService } from './screenshot.service';

@Module({
  imports: [
    HttpModule, // Importado para futuras necesidades de peticiones HTTP
  ],
  controllers: [ScreenshotController],
  providers: [ScreenshotService],
  exports: [ScreenshotService], // Exportamos el servicio para que otros módulos puedan usarlo
})
export class ScreenshotModule {}

import { IsUrl } from 'class-validator';

export class CreateScreenshotDto {
  @IsUrl(
    { require_protocol: true },
    {
      message: 'La URL debe ser válida y comenzar con http:// o https://',
    },
  )
  url: string;
}

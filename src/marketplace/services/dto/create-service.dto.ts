import { IsString, IsNotEmpty, IsEnum, IsArray, IsNumber, MinLength, IsOptional } from 'class-validator';

export class CreateServiceDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(50)
  description: string;

  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  categories: string[];

  @IsEnum(['from', 'fixed', 'hourly'])
  @IsNotEmpty()
  priceType: 'from' | 'fixed' | 'hourly';

  @IsNumber()
  @IsNotEmpty()
  price: number;

  @IsEnum(['public', 'private'])
  @IsNotEmpty()
  privacy: 'public' | 'private';

  @IsOptional()
  coverImage?: any; // This will be handled by Multer
}

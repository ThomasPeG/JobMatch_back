import { IsBoolean, IsDateString, IsOptional, ValidateIf } from 'class-validator';

export class DeadlineDto {
  @IsDateString()
  @IsOptional()
  @ValidateIf(o => o.asap === false)
  date: string | null;

  @IsBoolean()
  asap: boolean;
}

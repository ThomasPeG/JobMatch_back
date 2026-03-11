import { IsBoolean, IsNumber, IsOptional, ValidateIf } from 'class-validator';

export class BudgetDto {
  @IsNumber()
  @IsOptional()
  @ValidateIf(o => o.isPriceHidden === false)
  amount: number | null;

  @IsBoolean()
  isPriceHidden: boolean;
}

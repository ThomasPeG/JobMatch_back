import { IsString, IsOptional, IsEnum, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { BudgetDto } from './budget.dto';
import { DeadlineDto } from './deadline.dto';
import { ModalityDto } from './create-project.dto';

export class UpdateProjectDto {
  @IsEnum(['freelancer', 'company', 'both'])
  @IsOptional()
  searchType?: 'freelancer' | 'company' | 'both';

  @IsEnum(['public', 'private'])
  @IsOptional()
  privacy?: 'public' | 'private';

  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  categories?: string[];

  @ValidateNested()
  @Type(() => BudgetDto)
  @IsOptional()
  budget?: BudgetDto;

  @ValidateNested()
  @Type(() => DeadlineDto)
  @IsOptional()
  deadline?: DeadlineDto;

  @ValidateNested()
  @Type(() => ModalityDto)
  @IsOptional()
  modality?: ModalityDto;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  requirements?: string[];
}

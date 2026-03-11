import { IsString, IsNotEmpty, IsEnum, IsArray, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { BudgetDto } from './budget.dto';
import { DeadlineDto } from './deadline.dto';
import { LocationDto } from 'src/users/dto/location.dto';

export class ModalityDto {
  @IsEnum(['remote', 'on-site', 'hybrid'])
  type: 'remote' | 'on-site' | 'hybrid';

  @IsOptional()
  @ValidateNested()
  @Type(() => LocationDto)
  location?: LocationDto;
}


export class CreateProjectDto {
  @IsEnum(['freelancer', 'company', 'both'])
  @IsNotEmpty()
  searchType: 'freelancer' | 'company' | 'both';

  @IsEnum(['public', 'private'])
  @IsOptional()
  privacy?: 'public' | 'private';

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  category: string;

  @ValidateNested()
  @Type(() => BudgetDto)
  budget: BudgetDto;

  @ValidateNested()
  @Type(() => DeadlineDto)
  deadline: DeadlineDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => ModalityDto)
  modality?: ModalityDto;

  @IsArray()
  @IsString({ each: true })
  requirements: string[];

  // @IsEnum(['internal_chat', 'email'])
  // preferredContactMethod: 'internal_chat' | 'email';
}

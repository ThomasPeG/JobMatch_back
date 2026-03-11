import { IsEmail, IsNotEmpty, IsString, IsOptional, IsEnum, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { Role } from '../../common/enums/role.enum';

class RatingDto {
  @IsOptional()
  average?: number;

  @IsOptional()
  count?: number;
}

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsString()
  @IsOptional()
  fullName?: string;

  @IsString()
  @IsNotEmpty()
  @IsEnum(Role, { message: 'role must be one of the following values: company, freelancer, client' })
  role: Role;

  @IsOptional()
  @ValidateNested()
  @Type(() => RatingDto)
  rating?: RatingDto;

}

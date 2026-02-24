import {
  IsOptional,
  IsString,
  IsArray,
  IsUppercase,
  ArrayNotEmpty,
  ArrayMaxSize,
} from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @IsUppercase()
  base_currency?: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(100)
  @IsString({ each: true })
  favorites?: string[];
}

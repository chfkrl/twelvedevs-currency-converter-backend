import { IsOptional, IsString, IsUppercase, Matches } from 'class-validator';

export class RatesQueryDto {
  @IsOptional()
  @IsString()
  @IsUppercase()
  @Matches(/^[A-Z]{3}$/)
  base?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[A-Z]{3}(,[A-Z]{3})*$/)
  targets?: string;
}

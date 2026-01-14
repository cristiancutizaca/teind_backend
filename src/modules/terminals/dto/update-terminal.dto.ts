import { IsBoolean, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateTerminalDto {
  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  store_id?: string;
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

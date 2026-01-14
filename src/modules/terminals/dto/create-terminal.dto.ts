import { IsOptional, IsString } from 'class-validator';

export class CreateTerminalDto {
  @IsString()
  code!: string;

  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  store_id?: string;

  @IsOptional()
  is_active?: boolean;
}

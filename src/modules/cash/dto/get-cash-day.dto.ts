import { IsOptional, IsString } from 'class-validator';

export class GetCashDayDto {
  @IsOptional()
  @IsString()
  day?: string; // YYYY-MM-DD

  @IsOptional()
  @IsString()
  terminal_code?: string;

  @IsOptional()
  @IsString()
  store_code?: string;
}

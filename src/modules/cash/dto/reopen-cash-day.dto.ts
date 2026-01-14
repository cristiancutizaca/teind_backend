import { IsOptional, IsString } from 'class-validator';

export class ReopenCashDayDto {
  @IsOptional()
  @IsString()
  reason?: string;
}

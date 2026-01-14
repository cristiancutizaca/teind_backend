import { IsBoolean, IsInt, IsOptional, IsString } from 'class-validator';

export class AdjustStockDto {
  @IsString()
  location_id!: string;

  @IsInt()
  delta!: number; // puede ser positivo o negativo

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsBoolean()
  allow_negative_override?: boolean;
}

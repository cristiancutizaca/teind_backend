import { IsBoolean, IsObject, IsOptional, IsString } from 'class-validator';

export class UpdateVariantDto {
  @IsOptional()
  @IsString()
  variant_name?: string;

  @IsOptional()
  @IsString()
  sku?: string;

  @IsOptional()
  @IsString()
  barcode?: string;

  @IsOptional()
  @IsObject()
  attrs?: Record<string, any>;

  @IsOptional()
  @IsString()
  price?: string;

  @IsOptional()
  @IsString()
  cost?: string;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}

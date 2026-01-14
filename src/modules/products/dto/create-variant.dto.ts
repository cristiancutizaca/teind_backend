import { IsObject, IsOptional, IsString } from 'class-validator';

export class CreateVariantDto {
  @IsString()
  variant_name!: string;

  @IsOptional()
  @IsString()
  sku?: string;

  @IsOptional()
  @IsString()
  barcode?: string;

  @IsOptional()
  @IsObject()
  attrs?: Record<string, any>;

  @IsString()
  price!: string;

  @IsOptional()
  @IsString()
  cost?: string;
}

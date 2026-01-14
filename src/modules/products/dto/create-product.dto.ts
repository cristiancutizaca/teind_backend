import { IsObject, IsOptional, IsString } from 'class-validator';

export class CreateProductDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  // Variante default
  @IsOptional()
  @IsString()
  sku?: string;

  @IsOptional()
  @IsString()
  barcode?: string;

  @IsOptional()
  @IsString()
  variant_name?: string; // default: Única

  @IsOptional()
  @IsObject()
  attrs?: Record<string, any>;

  @IsString()
  price!: string; // numeric

  @IsOptional()
  @IsString()
  cost?: string;
}

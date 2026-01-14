import { IsIn, IsOptional, IsString, MinLength } from 'class-validator';

export class UpsertPersonDto {
  @IsIn(['DNI', 'RUC', 'OTHER', 'CE', 'PAS'])
  doc_type!: string;

  @IsString()
  @MinLength(6)
  doc_number!: string;

  @IsString()
  @MinLength(2)
  name!: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  phone?: string;
}

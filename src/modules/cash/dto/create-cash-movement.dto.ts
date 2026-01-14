import { IsIn, IsNumberString, IsOptional, IsString } from 'class-validator';

export class CreateCashMovementDto {
  // Fecha contable (YYYY-MM-DD). Se usa para ubicar/crear el cash_day.
  @IsString()
  day!: string;

  @IsString()
  terminal_id!: string;

  @IsIn(['IN', 'OUT'])
  move_type!: 'IN' | 'OUT';

  // Usamos string para no pelear con enums en el front.
  @IsString()
  category!: string;

  @IsNumberString()
  amount!: string;

  @IsOptional()
  @IsString()
  payment_method?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  doc_type?: string;

  @IsOptional()
  @IsString()
  doc_number?: string;

  @IsOptional()
  @IsString()
  person_id?: string;

  @IsOptional()
  @IsString()
  sale_id?: string;

  // Para cuando registras un gasto días después pero lo quieres "contable" en ese día.
  @IsOptional()
  @IsString()
  created_at?: string; // ISO
}

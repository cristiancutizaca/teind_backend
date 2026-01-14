import { IsNumberString, IsOptional, IsString } from 'class-validator';

export class CloseCashDayDto {
  // Lo que contó la persona que cierra.
  @IsNumberString()
  counted_cash!: string;

  @IsNumberString()
  counted_digital!: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

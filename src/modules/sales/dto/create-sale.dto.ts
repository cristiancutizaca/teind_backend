import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsEnum, IsInt, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import { DocType, PaymentMethod, SaleChannel } from '../../../common/enums';

class SaleItemInput {
  @IsString()
  variant_id!: string;

  @IsInt()
  @Min(1)
  qty!: number;
}

class PaymentInput {
  @IsEnum(PaymentMethod)
  method!: PaymentMethod;

  @Type(() => Number)
  @Min(0.01)
  amount!: number;

  @IsOptional()
  @IsString()
  reference?: string;
}

export class CreateSaleDto {
  /** Terminal/Caja que registra la venta */
  @IsString()
  terminal_id!: string;

  /** POS (tienda física) o ONLINE (recojo en tienda) */
  @IsEnum(SaleChannel)
  channel!: SaleChannel;

  /** Ticket/Boleta/Factura */
  @IsEnum(DocType)
  doc_type!: DocType;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => SaleItemInput)
  items!: SaleItemInput[];

  /** Regla actual: no se permite mixto. 1 método por venta. */
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(1)
  @ValidateNested({ each: true })
  @Type(() => PaymentInput)
  payments!: PaymentInput[];

  @IsOptional()
  @IsString()
  customer_person_id?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

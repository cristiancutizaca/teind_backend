import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../../common/roles.guard';
import { Roles } from '../../common/roles.decorator';
import { Role } from '../../common/enums';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CreateVariantDto } from './dto/create-variant.dto';
import { UpdateVariantDto } from './dto/update-variant.dto';

@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPER_ADMIN, Role.ADMIN)
export class ProductsController {
  constructor(private readonly service: ProductsService) {}

  @Get()
  list() {
    return this.service.list();
  }

  @Get(':product_id')
  get(@Param('product_id') product_id: string) {
    return this.service.get(product_id);
  }

  @Post()
  create(@Body() dto: CreateProductDto) {
    return this.service.create(dto);
  }

  @Patch(':product_id')
  update(@Param('product_id') product_id: string, @Body() dto: UpdateProductDto) {
    return this.service.update(product_id, dto);
  }

  @Post(':product_id/variants')
  createVariant(@Param('product_id') product_id: string, @Body() dto: CreateVariantDto) {
    return this.service.createVariant(product_id, dto);
  }

  @Patch('variants/:variant_id')
  updateVariant(@Param('variant_id') variant_id: string, @Body() dto: UpdateVariantDto) {
    return this.service.updateVariant(variant_id, dto);
  }
}

import { Controller, Get, Post, Body, Param, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ShipmentsService } from './shipments.service';
import { IsString, IsOptional, IsEnum, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { ShipmentType } from '@prisma/client';

class CreateShipmentDto {
  @IsEnum(ShipmentType) type: ShipmentType;
  @IsString() origin: string;
  @IsString() destination: string;
  @IsOptional() @IsNumber() @Type(() => Number) weight?: number;
  @IsOptional() @IsString() dimensions?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() pickupDate?: string;
  @IsOptional() @IsString() contactName?: string;
  @IsOptional() @IsString() contactPhone?: string;
}

@ApiTags('Shipments')
@ApiBearerAuth()
@Controller('shipments')
export class ShipmentsController {
  constructor(private svc: ShipmentsService) {}
  @Get() findAll(@Request() req: any) { return this.svc.findAll(req.user.id, req.user.role); }
  @Get(':id') findOne(@Param('id') id: string) { return this.svc.findOne(id); }
  @Post() create(@Body() dto: CreateShipmentDto, @Request() req: any) { return this.svc.create(dto, req.user.id); }
}

import { IsString, IsOptional, IsNumber, IsDateString, IsEnum, IsPositive } from 'class-validator';
import { InvoiceStatus } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateInvoiceDto {
  @ApiProperty({ example: 'E-commerce API Integration (v2)', required: false })
  @IsString()
  @IsOptional()
  projectName?: string;

  @ApiProperty({ example: 'Updated project scope...', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 280.0, required: false })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  amount?: number;

  @ApiProperty({ example: '2026-07-15T12:00:00.000Z', required: false })
  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @ApiProperty({ enum: InvoiceStatus, example: InvoiceStatus.CANCELLED, required: false })
  @IsEnum(InvoiceStatus)
  @IsOptional()
  status?: InvoiceStatus;
}

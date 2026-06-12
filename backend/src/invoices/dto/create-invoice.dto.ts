import { IsString, IsNotEmpty, IsNumber, IsOptional, IsDateString, IsPositive } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInvoiceDto {
  @ApiProperty({ example: 'INV-2026-042' })
  @IsString()
  @IsNotEmpty()
  invoiceNumber: string;

  @ApiProperty({ example: 'client-profile-uuid' })
  @IsString()
  @IsNotEmpty()
  clientId: string;

  @ApiProperty({ example: 'E-commerce API Integration' })
  @IsString()
  @IsNotEmpty()
  projectName: string;

  @ApiProperty({ example: 'Integration of Stellar payment gateway and product listing APIs.', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 250.0 })
  @IsNumber()
  @IsPositive()
  @IsNotEmpty()
  amount: number;

  @ApiProperty({ example: 'XLM', default: 'XLM' })
  @IsString()
  @IsOptional()
  currency?: string;

  @ApiProperty({ example: '2026-07-01T12:00:00.000Z' })
  @IsDateString()
  @IsNotEmpty()
  dueDate: string;
}

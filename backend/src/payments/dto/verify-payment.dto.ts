import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyPaymentDto {
  @ApiProperty({ example: '1a2b3c4d5e...' })
  @IsString()
  @IsNotEmpty()
  transactionHash: string;

  @ApiProperty({ example: 'invoice-uuid' })
  @IsString()
  @IsNotEmpty()
  invoiceId: string;
}

import { IsString, IsOptional, IsArray, IsUrl } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiProperty({ example: 'John Updated Doe', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'Kenya', required: false })
  @IsString()
  @IsOptional()
  country?: string;

  // Client Specific Fields
  @ApiProperty({ example: 'SuperTech Solutions', required: false })
  @IsString()
  @IsOptional()
  companyName?: string;

  // Freelancer Specific Fields
  @ApiProperty({ example: 'Senior Solidity and Soroban Developer', required: false })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiProperty({ example: ['React', 'NestJS', 'Stellar SDK', 'Solidity'], required: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  skills?: string[];

  @ApiProperty({ example: 'GA5Z3J2YSEAWV627XJPL7K7XQZTYFL37K3QG452KTR67Z5CBE6Y7J66P', required: false })
  @IsString()
  @IsOptional()
  walletAddress?: string;

  @ApiProperty({ example: 'https://johndoe-portfolio.dev', required: false })
  @IsUrl()
  @IsOptional()
  portfolioUrl?: string;
}

import { IsEmail, IsNotEmpty, IsString, MinLength, IsEnum, IsOptional, IsArray, IsUrl } from 'class-validator';
import { Role } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'password123', minLength: 6 })
  @IsString()
  @MinLength(6)
  @IsNotEmpty()
  password: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ enum: Role, example: Role.FREELANCER })
  @IsEnum(Role)
  @IsNotEmpty()
  role: Role;

  @ApiProperty({ example: 'Nigeria' })
  @IsString()
  @IsNotEmpty()
  country: string;

  // Client Profile Fields
  @ApiProperty({ example: 'GlobalTech Ltd', required: false })
  @IsString()
  @IsOptional()
  companyName?: string;

  // Freelancer Profile Fields
  @ApiProperty({ example: 'Experienced nodejs dev', required: false })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiProperty({ example: ['React', 'NestJS'], required: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  skills?: string[];

  @ApiProperty({ example: 'GA5Z3J2YSEAWV627XJPL7K7XQZTYFL37K3QG452KTR67Z5CBE6Y7J66P', required: false })
  @IsString()
  @IsOptional()
  walletAddress?: string;

  @ApiProperty({ example: 'https://johndoe.dev', required: false })
  @IsUrl()
  @IsOptional()
  portfolioUrl?: string;
}

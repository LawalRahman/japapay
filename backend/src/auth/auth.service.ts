/**
 * @fileoverview AuthService handles password hashing and issuing passport JWT tokens.
 */
import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    // 1. Check email exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    // 2. Hash password
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // 3. Create User & Profile inside transaction
    const user = await this.prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name: dto.name,
          email: dto.email,
          password: hashedPassword,
          role: dto.role,
          country: dto.country,
        },
      });

      if (dto.role === Role.FREELANCER) {
        await tx.freelancerProfile.create({
          data: {
            userId: newUser.id,
            bio: dto.bio,
            skills: dto.skills || [],
            walletAddress: dto.walletAddress,
            portfolioUrl: dto.portfolioUrl,
          },
        });
      } else if (dto.role === Role.CLIENT) {
        await tx.clientProfile.create({
          data: {
            userId: newUser.id,
            companyName: dto.companyName || `${dto.name}'s Company`,
          },
        });
      }

      return newUser;
    });

    // 4. Return tokens
    return this.generateTokens(user.id, user.email, user.role);
  }

  async login(dto: LoginDto) {
    // 1. Find user
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // 2. Validate password
    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // 3. Get profile details for frontend ease
    let profileData: any = null;
    if (user.role === Role.FREELANCER) {
      profileData = await this.prisma.freelancerProfile.findUnique({
        where: { userId: user.id },
      });
    } else if (user.role === Role.CLIENT) {
      profileData = await this.prisma.clientProfile.findUnique({
        where: { userId: user.id },
      });
    }

    // 4. Generate tokens
    const tokens = await this.generateTokens(user.id, user.email, user.role);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        country: user.country,
        profile: profileData,
      },
    };
  }

  async refresh(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid token');
    }

    return this.generateTokens(user.id, user.email, user.role);
  }

  private async generateTokens(userId: string, email: string, role: Role) {
    const payload = { sub: userId, email, role };
    
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_SECRET || 'super_secret_jwt_key_for_afripay_2026',
        expiresIn: (process.env.JWT_EXPIRES_IN || '1d') as any,
      }),
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_REFRESH_SECRET || 'super_secret_jwt_refresh_key_for_afripay_2026',
        expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as any,
      }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }
}

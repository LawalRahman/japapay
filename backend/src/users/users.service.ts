/**
 * @fileoverview UsersService manages profile metadata changes inside database structures.
 */
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Role } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        country: true,
        createdAt: true,
        freelancerProfile: true,
        clientProfile: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateProfile(userId: string, role: Role, dto: UpdateProfileDto) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Update general User info
      const updateUserData: any = {};
      if (dto.name) updateUserData.name = dto.name;
      if (dto.country) updateUserData.country = dto.country;

      if (Object.keys(updateUserData).length > 0) {
        await tx.user.update({
          where: { id: userId },
          data: updateUserData,
        });
      }

      // 2. Update role-specific profile
      if (role === Role.FREELANCER) {
        const updateFreelancerData: any = {};
        if (dto.bio !== undefined) updateFreelancerData.bio = dto.bio;
        if (dto.skills !== undefined) updateFreelancerData.skills = dto.skills;
        if (dto.walletAddress !== undefined) updateFreelancerData.walletAddress = dto.walletAddress;
        if (dto.portfolioUrl !== undefined) updateFreelancerData.portfolioUrl = dto.portfolioUrl;

        await tx.freelancerProfile.update({
          where: { userId },
          data: updateFreelancerData,
        });
      } else if (role === Role.CLIENT) {
        const updateClientData: any = {};
        if (dto.companyName) updateClientData.companyName = dto.companyName;

        await tx.clientProfile.update({
          where: { userId },
          data: updateClientData,
        });
      }

      // Return refreshed profile
      return tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          country: true,
          freelancerProfile: true,
          clientProfile: true,
        },
      });
    });
  }

  async getAllUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        country: true,
        createdAt: true,
        freelancerProfile: true,
        clientProfile: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

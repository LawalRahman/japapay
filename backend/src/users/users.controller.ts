/**
 * @fileoverview UsersController handles user profile modifications.
 */
import { Controller, Get, Patch, Body, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'Profile details fetched successfully.' })
  async getProfile(@Request() req: any) {
    return this.usersService.getProfile(req.user.id);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update profile details' })
  @ApiResponse({ status: 200, description: 'Profile updated successfully.' })
  async updateProfile(@Request() req: any, @Body() updateDto: UpdateProfileDto) {
    return this.usersService.updateProfile(req.user.id, req.user.role, updateDto);
  }

  @Get('list')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get list of all registered users (Admin only)' })
  @ApiResponse({ status: 200, description: 'List of users returned.' })
  async getAllUsers() {
    return this.usersService.getAllUsers();
  }
}

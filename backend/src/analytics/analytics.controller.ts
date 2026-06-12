/**
 * @fileoverview AnalyticsController manages request routing for AfriPay dashboard metrics.
 * It secures paths and processes queries for system metrics based on roles.
 */
import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get()
  @ApiOperation({ summary: 'Get dashboard analytics metrics' })
  @ApiResponse({ status: 200, description: 'Role-specific dashboard statistics.' })
  async getMetrics(@Request() req: any) {
    return this.analyticsService.getDashboardMetrics(req.user.id, req.user.role);
  }
}

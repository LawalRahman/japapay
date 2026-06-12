/**
 * @fileoverview InvoicesController routes CRUD queries and PDF generation triggers.
 */
import { Controller, Get, Post, Patch, Body, Param, UseGuards, Request, Res } from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';
import type { Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Invoices')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('invoices')
export class InvoicesController {
  constructor(private invoicesService: InvoicesService) {}

  @Post()
  @Roles(Role.FREELANCER)
  @ApiOperation({ summary: 'Create a new invoice (Freelancer only)' })
  @ApiResponse({ status: 201, description: 'Invoice created successfully.' })
  async create(@Request() req: any, @Body() createDto: CreateInvoiceDto) {
    return this.invoicesService.create(req.user.id, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get list of invoices' })
  @ApiResponse({ status: 200, description: 'Returns invoices filtered by user role.' })
  async findAll(@Request() req: any) {
    return this.invoicesService.findAll(req.user.id, req.user.role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single invoice details' })
  @ApiResponse({ status: 200, description: 'Invoice details returned.' })
  async findOne(@Param('id') id: string, @Request() req: any) {
    return this.invoicesService.findOne(id, req.user.id, req.user.role);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update invoice details' })
  @ApiResponse({ status: 200, description: 'Invoice updated successfully.' })
  async update(
    @Param('id') id: string,
    @Request() req: any,
    @Body() updateDto: UpdateInvoiceDto,
  ) {
    return this.invoicesService.update(id, req.user.id, req.user.role, updateDto);
  }

  @Get(':id/pdf')
  @ApiOperation({ summary: 'Download invoice as PDF' })
  @ApiResponse({ status: 200, description: 'Triggers a PDF file download.' })
  async getPdf(@Param('id') id: string, @Request() req: any, @Res() res: Response) {
    try {
      const buffer = await this.invoicesService.generatePdf(id, req.user.id, req.user.role);
      
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename=invoice-${id}.pdf`,
        'Content-Length': buffer.length.toString(),
      });
      
      res.end(buffer);
    } catch (err) {
      res.status(500).json({ message: 'Error generating PDF invoice', error: err.message });
    }
  }
}

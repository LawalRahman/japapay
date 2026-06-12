/**
 * @fileoverview InvoicesService validates invoice attributes and compiles PDF records.
 */
import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { Role, InvoiceStatus } from '@prisma/client';
import PDFDocument from 'pdfkit';

@Injectable()
export class InvoicesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateInvoiceDto) {
    // 1. Verify user is a Freelancer and has a profile
    const freelancer = await this.prisma.freelancerProfile.findUnique({
      where: { userId },
      include: { user: true },
    });

    if (!freelancer) {
      throw new ForbiddenException('Only freelancers can generate invoices.');
    }

    // 2. Verify Client exists
    const client = await this.prisma.clientProfile.findUnique({
      where: { id: dto.clientId },
      include: { user: true },
    });

    if (!client) {
      throw new BadRequestException('Client profile not found.');
    }

    // 3. Verify invoice number uniqueness
    const existing = await this.prisma.invoice.findUnique({
      where: { invoiceNumber: dto.invoiceNumber },
    });

    if (existing) {
      throw new BadRequestException(`Invoice number ${dto.invoiceNumber} already exists.`);
    }

    // 4. Create invoice
    const invoice = await this.prisma.invoice.create({
      data: {
        invoiceNumber: dto.invoiceNumber,
        clientId: dto.clientId,
        freelancerId: freelancer.id,
        projectName: dto.projectName,
        description: dto.description,
        amount: dto.amount,
        currency: dto.currency || 'XLM',
        dueDate: new Date(dto.dueDate),
        status: InvoiceStatus.DRAFT,
      },
      include: {
        client: { include: { user: true } },
        freelancer: { include: { user: true } },
      },
    });

    // 5. Create in-app notification for the client
    await this.prisma.notification.create({
      data: {
        userId: client.user.id,
        title: 'New Invoice Received',
        body: `${freelancer.user.name} has sent you invoice ${dto.invoiceNumber} for ${dto.amount} ${invoice.currency}.`,
      },
    });

    return invoice;
  }

  async findAll(userId: string, role: Role) {
    if (role === Role.ADMIN) {
      return this.prisma.invoice.findMany({
        include: {
          client: { include: { user: true } },
          freelancer: { include: { user: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (role === Role.FREELANCER) {
      const profile = await this.prisma.freelancerProfile.findUnique({
        where: { userId },
      });
      if (!profile) return [];
      return this.prisma.invoice.findMany({
        where: { freelancerId: profile.id },
        include: {
          client: { include: { user: true } },
          freelancer: { include: { user: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (role === Role.CLIENT) {
      const profile = await this.prisma.clientProfile.findUnique({
        where: { userId },
      });
      if (!profile) return [];
      return this.prisma.invoice.findMany({
        where: { clientId: profile.id },
        include: {
          client: { include: { user: true } },
          freelancer: { include: { user: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    return [];
  }

  async findOne(id: string, userId: string, role: Role) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id },
      include: {
        client: { include: { user: true } },
        freelancer: { include: { user: true } },
        transaction: true,
        escrow: true,
      },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    // Access control
    if (role !== Role.ADMIN) {
      const isFreelancerOwner = invoice.freelancer.userId === userId;
      const isClientOwner = invoice.client.userId === userId;
      if (!isFreelancerOwner && !isClientOwner) {
        throw new ForbiddenException('Access denied to this invoice');
      }
    }

    return invoice;
  }

  async update(id: string, userId: string, role: Role, dto: UpdateInvoiceDto) {
    const invoice = await this.findOne(id, userId, role);

    // Only allow owner freelancer or admin to update details
    if (role !== Role.ADMIN && invoice.freelancer.userId !== userId) {
      // Clients can only update status if it's marking as cancelled/paid? No, let's keep status update rules secure:
      // Freelancer can change draft -> sent, or cancel it.
      // Admin can do anything.
      if (dto.status !== InvoiceStatus.CANCELLED) {
        throw new ForbiddenException('Only the invoicing freelancer can modify these fields.');
      }
    }

    const updateData: any = {};
    if (dto.projectName) updateData.projectName = dto.projectName;
    if (dto.description) updateData.description = dto.description;
    if (dto.amount) updateData.amount = dto.amount;
    if (dto.dueDate) updateData.dueDate = new Date(dto.dueDate);
    if (dto.status) updateData.status = dto.status;

    return this.prisma.invoice.update({
      where: { id },
      data: updateData,
      include: {
        client: { include: { user: true } },
        freelancer: { include: { user: true } },
        transaction: true,
        escrow: true,
      },
    });
  }

  async generatePdf(id: string, userId: string, role: Role): Promise<Buffer> {
    const invoice = await this.findOne(id, userId, role);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (err) => reject(err));

      // Header block
      doc
        .fillColor('#6D28D9') // Purple primary
        .fontSize(22)
        .text('AfriPay Freelance', 50, 50, { align: 'left' })
        .fillColor('#4B5563')
        .fontSize(10)
        .text('Decentralized Instant Payments for African Talent', 50, 75);

      doc
        .fillColor('#1F2937')
        .fontSize(14)
        .text('INVOICE', 400, 50, { align: 'right' })
        .fontSize(10)
        .text(`Number: ${invoice.invoiceNumber}`, 400, 70, { align: 'right' })
        .text(`Date: ${invoice.createdAt.toLocaleDateString()}`, 400, 85, { align: 'right' })
        .text(`Due: ${invoice.dueDate.toLocaleDateString()}`, 400, 100, { align: 'right' });

      doc.moveDown(2);

      // Line separating header from details
      doc.strokeColor('#E5E7EB').lineWidth(1).moveTo(50, 125).lineTo(550, 125).stroke();

      // Client & Freelancer Information
      doc.moveDown(1.5);
      
      const detailsTop = 140;
      doc
        .fillColor('#6B7280')
        .text('Billed From:', 50, detailsTop)
        .fillColor('#111827')
        .fontSize(12)
        .text(invoice.freelancer.user.name, 50, detailsTop + 15)
        .fontSize(10)
        .fillColor('#4B5563')
        .text(`Email: ${invoice.freelancer.user.email}`, 50, detailsTop + 30)
        .text(`Country: ${invoice.freelancer.user.country}`, 50, detailsTop + 45)
        .text(`Stellar Wallet:`, 50, detailsTop + 60)
        .fillColor('#6D28D9')
        .text(invoice.freelancer.walletAddress || 'Not Configured', 50, detailsTop + 72, { width: 200, lineBreak: true });

      doc
        .fillColor('#6B7280')
        .text('Billed To:', 320, detailsTop)
        .fillColor('#111827')
        .fontSize(12)
        .text(invoice.client.companyName, 320, detailsTop + 15)
        .fontSize(10)
        .fillColor('#4B5563')
        .text(`Contact: ${invoice.client.user.name}`, 320, detailsTop + 30)
        .text(`Email: ${invoice.client.user.email}`, 320, detailsTop + 45)
        .text(`Country: ${invoice.client.user.country}`, 320, detailsTop + 60);

      doc.moveDown(4);

      // Invoice Items Table Headers
      const tableTop = 270;
      doc
        .fillColor('#1F2937')
        .font('Helvetica-Bold')
        .fontSize(10)
        .text('Project & Description', 50, tableTop)
        .text('Status', 350, tableTop, { align: 'center' })
        .text('Amount', 450, tableTop, { align: 'right' });

      doc.strokeColor('#D1D5DB').lineWidth(1).moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

      // Invoice Items Table Row
      const rowTop = tableTop + 25;
      doc
        .fillColor('#111827')
        .font('Helvetica')
        .text(invoice.projectName, 50, rowTop, { width: 280 })
        .fontSize(8)
        .fillColor('#6B7280')
        .text(invoice.description || 'No project description provided.', 50, rowTop + 15, { width: 280 })
        .fontSize(10)
        .fillColor('#111827')
        .text(invoice.status.toUpperCase(), 350, rowTop, { align: 'center' })
        .text(`${invoice.amount.toFixed(2)} ${invoice.currency}`, 450, rowTop, { align: 'right' });

      doc.strokeColor('#E5E7EB').lineWidth(1).moveTo(50, rowTop + 45).lineTo(550, rowTop + 45).stroke();

      // Total block
      const totalTop = rowTop + 60;
      doc
        .fontSize(12)
        .fillColor('#4B5563')
        .text('Total:', 350, totalTop, { align: 'right' })
        .fillColor('#6D28D9')
        .font('Helvetica-Bold')
        .fontSize(14)
        .text(`${invoice.amount.toFixed(2)} ${invoice.currency}`, 450, totalTop, { align: 'right' });

      doc.moveDown(3);

      // Payment Details
      doc
        .fillColor('#111827')
        .fontSize(11)
        .text('Stellar Blockchain Payment Instructions', 50, totalTop + 60)
        .fontSize(9)
        .fillColor('#4B5563')
        .text(`To complete payment, send exactly ${invoice.amount} ${invoice.currency} on the Stellar network.`, 50, totalTop + 75)
        .text(`Destination Wallet Address: ${invoice.freelancer.walletAddress || 'N/A'}`, 50, totalTop + 90)
        .text(`Required Memo (Text): ${invoice.invoiceNumber}`, 50, totalTop + 105);

      // Footer
      doc
        .fontSize(8)
        .fillColor('#9CA3AF')
        .text('Thank you for choosing AfriPay. Securely verified on the Stellar Blockchain.', 50, 700, { align: 'center' });

      doc.end();
    });
  }
}

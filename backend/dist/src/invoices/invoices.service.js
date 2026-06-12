"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoicesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
const pdfkit_1 = __importDefault(require("pdfkit"));
let InvoicesService = class InvoicesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, dto) {
        const freelancer = await this.prisma.freelancerProfile.findUnique({
            where: { userId },
            include: { user: true },
        });
        if (!freelancer) {
            throw new common_1.ForbiddenException('Only freelancers can generate invoices.');
        }
        const client = await this.prisma.clientProfile.findUnique({
            where: { id: dto.clientId },
            include: { user: true },
        });
        if (!client) {
            throw new common_1.BadRequestException('Client profile not found.');
        }
        const existing = await this.prisma.invoice.findUnique({
            where: { invoiceNumber: dto.invoiceNumber },
        });
        if (existing) {
            throw new common_1.BadRequestException(`Invoice number ${dto.invoiceNumber} already exists.`);
        }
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
                status: client_1.InvoiceStatus.DRAFT,
            },
            include: {
                client: { include: { user: true } },
                freelancer: { include: { user: true } },
            },
        });
        await this.prisma.notification.create({
            data: {
                userId: client.user.id,
                title: 'New Invoice Received',
                body: `${freelancer.user.name} has sent you invoice ${dto.invoiceNumber} for ${dto.amount} ${invoice.currency}.`,
            },
        });
        return invoice;
    }
    async findAll(userId, role) {
        if (role === client_1.Role.ADMIN) {
            return this.prisma.invoice.findMany({
                include: {
                    client: { include: { user: true } },
                    freelancer: { include: { user: true } },
                },
                orderBy: { createdAt: 'desc' },
            });
        }
        if (role === client_1.Role.FREELANCER) {
            const profile = await this.prisma.freelancerProfile.findUnique({
                where: { userId },
            });
            if (!profile)
                return [];
            return this.prisma.invoice.findMany({
                where: { freelancerId: profile.id },
                include: {
                    client: { include: { user: true } },
                    freelancer: { include: { user: true } },
                },
                orderBy: { createdAt: 'desc' },
            });
        }
        if (role === client_1.Role.CLIENT) {
            const profile = await this.prisma.clientProfile.findUnique({
                where: { userId },
            });
            if (!profile)
                return [];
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
    async findOne(id, userId, role) {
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
            throw new common_1.NotFoundException('Invoice not found');
        }
        if (role !== client_1.Role.ADMIN) {
            const isFreelancerOwner = invoice.freelancer.userId === userId;
            const isClientOwner = invoice.client.userId === userId;
            if (!isFreelancerOwner && !isClientOwner) {
                throw new common_1.ForbiddenException('Access denied to this invoice');
            }
        }
        return invoice;
    }
    async update(id, userId, role, dto) {
        const invoice = await this.findOne(id, userId, role);
        if (role !== client_1.Role.ADMIN && invoice.freelancer.userId !== userId) {
            if (dto.status !== client_1.InvoiceStatus.CANCELLED) {
                throw new common_1.ForbiddenException('Only the invoicing freelancer can modify these fields.');
            }
        }
        const updateData = {};
        if (dto.projectName)
            updateData.projectName = dto.projectName;
        if (dto.description)
            updateData.description = dto.description;
        if (dto.amount)
            updateData.amount = dto.amount;
        if (dto.dueDate)
            updateData.dueDate = new Date(dto.dueDate);
        if (dto.status)
            updateData.status = dto.status;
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
    async generatePdf(id, userId, role) {
        const invoice = await this.findOne(id, userId, role);
        return new Promise((resolve, reject) => {
            const doc = new pdfkit_1.default({ margin: 50 });
            const chunks = [];
            doc.on('data', (chunk) => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', (err) => reject(err));
            doc
                .fillColor('#6D28D9')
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
            doc.strokeColor('#E5E7EB').lineWidth(1).moveTo(50, 125).lineTo(550, 125).stroke();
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
            const tableTop = 270;
            doc
                .fillColor('#1F2937')
                .font('Helvetica-Bold')
                .fontSize(10)
                .text('Project & Description', 50, tableTop)
                .text('Status', 350, tableTop, { align: 'center' })
                .text('Amount', 450, tableTop, { align: 'right' });
            doc.strokeColor('#D1D5DB').lineWidth(1).moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();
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
            doc
                .fillColor('#111827')
                .fontSize(11)
                .text('Stellar Blockchain Payment Instructions', 50, totalTop + 60)
                .fontSize(9)
                .fillColor('#4B5563')
                .text(`To complete payment, send exactly ${invoice.amount} ${invoice.currency} on the Stellar network.`, 50, totalTop + 75)
                .text(`Destination Wallet Address: ${invoice.freelancer.walletAddress || 'N/A'}`, 50, totalTop + 90)
                .text(`Required Memo (Text): ${invoice.invoiceNumber}`, 50, totalTop + 105);
            doc
                .fontSize(8)
                .fillColor('#9CA3AF')
                .text('Thank you for choosing AfriPay. Securely verified on the Stellar Blockchain.', 50, 700, { align: 'center' });
            doc.end();
        });
    }
};
exports.InvoicesService = InvoicesService;
exports.InvoicesService = InvoicesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InvoicesService);
//# sourceMappingURL=invoices.service.js.map
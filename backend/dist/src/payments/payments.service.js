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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const stellar_service_1 = require("../stellar/stellar.service");
const client_1 = require("@prisma/client");
let PaymentsService = class PaymentsService {
    prisma;
    stellarService;
    constructor(prisma, stellarService) {
        this.prisma = prisma;
        this.stellarService = stellarService;
    }
    async verifyPayment(userId, role, dto) {
        const invoice = await this.prisma.invoice.findUnique({
            where: { id: dto.invoiceId },
            include: {
                freelancer: { include: { user: true } },
                client: { include: { user: true } },
            },
        });
        if (!invoice) {
            throw new common_1.NotFoundException('Invoice not found');
        }
        if (invoice.status === client_1.InvoiceStatus.PAID) {
            throw new common_1.BadRequestException('Invoice has already been paid');
        }
        const freelancerWallet = invoice.freelancer.walletAddress;
        if (!freelancerWallet) {
            throw new common_1.BadRequestException('Freelancer does not have a registered Stellar wallet');
        }
        const isVerified = await this.stellarService.verifyDirectPayment(dto.transactionHash, freelancerWallet, invoice.amount, invoice.invoiceNumber);
        if (!isVerified) {
            throw new common_1.BadRequestException('Payment verification failed. Please check transaction details.');
        }
        return this.prisma.$transaction(async (tx) => {
            const updatedInvoice = await tx.invoice.update({
                where: { id: invoice.id },
                data: { status: client_1.InvoiceStatus.PAID },
            });
            await tx.transaction.create({
                data: {
                    invoiceId: invoice.id,
                    stellarHash: dto.transactionHash,
                    senderWallet: invoice.client.user.email,
                    receiverWallet: freelancerWallet,
                    amount: invoice.amount,
                    currency: invoice.currency,
                    network: process.env.STELLAR_NETWORK || 'testnet',
                },
            });
            await tx.notification.create({
                data: {
                    userId: invoice.freelancer.userId,
                    title: 'Invoice Paid',
                    body: `Invoice ${invoice.invoiceNumber} has been paid directly on-chain. ${invoice.amount} ${invoice.currency} received.`,
                },
            });
            return updatedInvoice;
        });
    }
    async createEscrow(userId, role, dto) {
        const invoice = await this.prisma.invoice.findUnique({
            where: { id: dto.invoiceId },
            include: {
                freelancer: { include: { user: true } },
                client: { include: { user: true } },
            },
        });
        if (!invoice) {
            throw new common_1.NotFoundException('Invoice not found');
        }
        const existingEscrow = await this.prisma.escrow.findUnique({
            where: { invoiceId: invoice.id },
        });
        if (existingEscrow) {
            throw new common_1.BadRequestException('Escrow has already been initialized for this invoice.');
        }
        const fundingCheck = await this.stellarService.verifyEscrowFunding(dto.transactionHash, invoice.amount, invoice.invoiceNumber);
        if (!fundingCheck.success) {
            throw new common_1.BadRequestException('Failed to verify escrow deposit on-chain.');
        }
        const platformEscrowWallet = this.stellarService.getEscrowWalletAddress();
        return this.prisma.$transaction(async (tx) => {
            const escrow = await tx.escrow.create({
                data: {
                    invoiceId: invoice.id,
                    amount: invoice.amount,
                    status: client_1.EscrowStatus.FUNDED,
                    escrowWallet: platformEscrowWallet,
                },
            });
            await tx.invoice.update({
                where: { id: invoice.id },
                data: { status: client_1.InvoiceStatus.SENT },
            });
            await tx.notification.create({
                data: {
                    userId: invoice.freelancer.userId,
                    title: 'Escrow Account Funded',
                    body: `Escrow for invoice ${invoice.invoiceNumber} has been funded with ${invoice.amount} ${invoice.currency}. You can begin work now!`,
                },
            });
            return escrow;
        });
    }
    async releaseEscrow(userId, role, invoiceId) {
        const invoice = await this.prisma.invoice.findUnique({
            where: { id: invoiceId },
            include: {
                client: { include: { user: true } },
                freelancer: { include: { user: true } },
                escrow: true,
            },
        });
        if (!invoice) {
            throw new common_1.NotFoundException('Invoice not found');
        }
        if (!invoice.escrow) {
            throw new common_1.BadRequestException('No escrow account found for this invoice.');
        }
        if (invoice.escrow.status !== client_1.EscrowStatus.FUNDED && invoice.escrow.status !== client_1.EscrowStatus.IN_PROGRESS) {
            throw new common_1.BadRequestException(`Escrow cannot be released. Current status: ${invoice.escrow.status}`);
        }
        if (role !== client_1.Role.ADMIN && invoice.client.userId !== userId) {
            throw new common_1.ForbiddenException('Only the client who funded the escrow can approve release.');
        }
        const freelancerWallet = invoice.freelancer.walletAddress;
        if (!freelancerWallet) {
            throw new common_1.BadRequestException('Freelancer Stellar wallet address is missing.');
        }
        const releaseHash = await this.stellarService.releaseEscrow(freelancerWallet, invoice.amount, invoice.invoiceNumber);
        return this.prisma.$transaction(async (tx) => {
            await tx.escrow.update({
                where: { invoiceId },
                data: { status: client_1.EscrowStatus.RELEASED },
            });
            const updatedInvoice = await tx.invoice.update({
                where: { id: invoiceId },
                data: { status: client_1.InvoiceStatus.PAID },
            });
            await tx.transaction.create({
                data: {
                    invoiceId: invoice.id,
                    stellarHash: releaseHash,
                    senderWallet: invoice.escrow?.escrowWallet || 'ESCROW',
                    receiverWallet: freelancerWallet,
                    amount: invoice.amount,
                    currency: invoice.currency,
                    network: process.env.STELLAR_NETWORK || 'testnet',
                },
            });
            await tx.notification.create({
                data: {
                    userId: invoice.freelancer.userId,
                    title: 'Escrow Funds Released',
                    body: `Escrow for invoice ${invoice.invoiceNumber} has been approved. ${invoice.amount} ${invoice.currency} has been sent to your wallet.`,
                },
            });
            return updatedInvoice;
        });
    }
    async disputeEscrow(userId, role, invoiceId) {
        const invoice = await this.prisma.invoice.findUnique({
            where: { id: invoiceId },
            include: {
                client: { include: { user: true } },
                freelancer: { include: { user: true } },
                escrow: true,
            },
        });
        if (!invoice || !invoice.escrow) {
            throw new common_1.NotFoundException('Escrow account not found');
        }
        if (invoice.escrow.status !== client_1.EscrowStatus.FUNDED && invoice.escrow.status !== client_1.EscrowStatus.IN_PROGRESS) {
            throw new common_1.BadRequestException('Only active funded escrows can be put in dispute.');
        }
        if (role !== client_1.Role.ADMIN && invoice.client.userId !== userId && invoice.freelancer.userId !== userId) {
            throw new common_1.ForbiddenException('Access denied.');
        }
        return this.prisma.$transaction(async (tx) => {
            const escrow = await tx.escrow.update({
                where: { invoiceId },
                data: { status: client_1.EscrowStatus.DISPUTED },
            });
            const notifyMessage = `Escrow dispute filed for invoice ${invoice.invoiceNumber}. Admin will review the project details.`;
            await tx.notification.create({
                data: { userId: invoice.freelancer.userId, title: 'Escrow Disputed', body: notifyMessage },
            });
            await tx.notification.create({
                data: { userId: invoice.client.userId, title: 'Escrow Disputed', body: notifyMessage },
            });
            return escrow;
        });
    }
    async resolveDispute(userId, invoiceId, action) {
        const invoice = await this.prisma.invoice.findUnique({
            where: { id: invoiceId },
            include: {
                client: { include: { user: true } },
                freelancer: { include: { user: true } },
                escrow: true,
            },
        });
        if (!invoice || !invoice.escrow || invoice.escrow.status !== client_1.EscrowStatus.DISPUTED) {
            throw new common_1.BadRequestException('No disputed escrow found for this invoice.');
        }
        if (action === 'release') {
            return this.releaseEscrow(userId, client_1.Role.ADMIN, invoiceId);
        }
        else {
            const refundHash = await this.stellarService.releaseEscrow(invoice.escrow.escrowWallet || 'GDSENDERWALLET1234567890ABCDEF1234567890ABCDEF1234567890', invoice.amount, `${invoice.invoiceNumber}-REFUND`);
            return this.prisma.$transaction(async (tx) => {
                await tx.escrow.update({
                    where: { invoiceId },
                    data: { status: client_1.EscrowStatus.RELEASED },
                });
                const updatedInvoice = await tx.invoice.update({
                    where: { id: invoiceId },
                    data: { status: client_1.InvoiceStatus.CANCELLED },
                });
                await tx.notification.create({
                    data: {
                        userId: invoice.client.userId,
                        title: 'Escrow Refunded',
                        body: `Dispute resolved. Escrow for invoice ${invoice.invoiceNumber} refunded to your account.`,
                    },
                });
                await tx.notification.create({
                    data: {
                        userId: invoice.freelancer.userId,
                        title: 'Escrow Refunded to Client',
                        body: `Dispute resolved. Escrow for invoice ${invoice.invoiceNumber} has been refunded to the client.`,
                    },
                });
                return updatedInvoice;
            });
        }
    }
    async getEscrowAddress() {
        return { address: this.stellarService.getEscrowWalletAddress() };
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        stellar_service_1.StellarService])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map
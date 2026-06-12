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
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let AnalyticsService = class AnalyticsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getDashboardMetrics(userId, role) {
        if (role === client_1.Role.FREELANCER) {
            return this.getFreelancerMetrics(userId);
        }
        else if (role === client_1.Role.CLIENT) {
            return this.getClientMetrics(userId);
        }
        else if (role === client_1.Role.ADMIN) {
            return this.getAdminMetrics();
        }
        else {
            throw new common_1.ForbiddenException('Invalid role for dashboard analytics');
        }
    }
    async getFreelancerMetrics(userId) {
        const profile = await this.prisma.freelancerProfile.findUnique({
            where: { userId },
        });
        if (!profile) {
            return {
                totalEarnings: 0,
                pendingPayments: 0,
                completedPayments: 0,
                activeClients: 0,
                monthlyEarnings: [],
                recentInvoices: [],
            };
        }
        const invoices = await this.prisma.invoice.findMany({
            where: { freelancerId: profile.id },
            include: { client: { include: { user: true } } },
            orderBy: { createdAt: 'desc' },
        });
        const totalEarnings = invoices
            .filter((inv) => inv.status === client_1.InvoiceStatus.PAID)
            .reduce((sum, inv) => sum + inv.amount, 0);
        const pendingPayments = invoices
            .filter((inv) => inv.status === client_1.InvoiceStatus.SENT)
            .reduce((sum, inv) => sum + inv.amount, 0);
        const completedCount = invoices.filter((inv) => inv.status === client_1.InvoiceStatus.PAID).length;
        const clientIds = new Set(invoices.map((inv) => inv.clientId));
        const activeClientsCount = clientIds.size;
        const monthlyEarnings = this.groupInvoicesByMonth(invoices.filter((inv) => inv.status === client_1.InvoiceStatus.PAID));
        const recentInvoices = invoices.slice(0, 5).map((inv) => ({
            id: inv.id,
            invoiceNumber: inv.invoiceNumber,
            clientName: inv.client.companyName,
            amount: inv.amount,
            currency: inv.currency,
            status: inv.status,
            date: inv.createdAt.toLocaleDateString(),
        }));
        return {
            totalEarnings,
            pendingPayments,
            completedPayments: completedCount,
            activeClients: activeClientsCount,
            monthlyEarnings,
            recentInvoices,
        };
    }
    async getClientMetrics(userId) {
        const profile = await this.prisma.clientProfile.findUnique({
            where: { userId },
        });
        if (!profile) {
            return {
                totalSpent: 0,
                outstandingInvoices: 0,
                completedPayments: 0,
                activeFreelancers: 0,
                monthlySpending: [],
                recentActivity: [],
            };
        }
        const invoices = await this.prisma.invoice.findMany({
            where: { clientId: profile.id },
            include: { freelancer: { include: { user: true } }, escrow: true },
            orderBy: { createdAt: 'desc' },
        });
        const totalSpent = invoices
            .filter((inv) => inv.status === client_1.InvoiceStatus.PAID)
            .reduce((sum, inv) => sum + inv.amount, 0);
        const outstandingInvoices = invoices
            .filter((inv) => inv.status === client_1.InvoiceStatus.SENT)
            .reduce((sum, inv) => sum + inv.amount, 0);
        const completedCount = invoices.filter((inv) => inv.status === client_1.InvoiceStatus.PAID).length;
        const freelancerIds = new Set(invoices.map((inv) => inv.freelancerId));
        const activeFreelancersCount = freelancerIds.size;
        const monthlySpending = this.groupInvoicesByMonth(invoices.filter((inv) => inv.status === client_1.InvoiceStatus.PAID));
        const recentActivity = invoices.slice(0, 5).map((inv) => ({
            id: inv.id,
            invoiceNumber: inv.invoiceNumber,
            freelancerName: inv.freelancer.user.name,
            amount: inv.amount,
            currency: inv.currency,
            status: inv.status,
            dueDate: inv.dueDate.toLocaleDateString(),
            hasEscrow: !!inv.escrow,
            escrowStatus: inv.escrow?.status || null,
        }));
        return {
            totalSpent,
            outstandingInvoices,
            completedPayments: completedCount,
            activeFreelancers: activeFreelancersCount,
            monthlySpending,
            recentActivity,
        };
    }
    async getAdminMetrics() {
        const [users, invoices, escrows, transactions] = await Promise.all([
            this.prisma.user.findMany({ select: { role: true } }),
            this.prisma.invoice.findMany({ orderBy: { createdAt: 'desc' } }),
            this.prisma.escrow.findMany(),
            this.prisma.transaction.findMany({ orderBy: { timestamp: 'desc' } }),
        ]);
        const totalTransactions = transactions.length;
        const activeUsers = users.length;
        const revenue = invoices
            .filter((inv) => inv.status === client_1.InvoiceStatus.PAID)
            .reduce((sum, inv) => sum + inv.amount, 0);
        const disputes = escrows.filter((esc) => esc.status === client_1.EscrowStatus.DISPUTED).length;
        const recentPayments = transactions.slice(0, 10).map((tx) => ({
            id: tx.id,
            stellarHash: tx.stellarHash,
            amount: tx.amount,
            currency: tx.currency,
            network: tx.network,
            timestamp: tx.timestamp.toLocaleDateString(),
        }));
        const globalVolumeTrend = this.groupInvoicesByMonth(invoices.filter((inv) => inv.status === client_1.InvoiceStatus.PAID));
        return {
            totalTransactions,
            activeUsers,
            revenue,
            disputes,
            globalVolumeTrend,
            recentPayments,
        };
    }
    groupInvoicesByMonth(paidInvoices) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const currentMonth = new Date().getMonth();
        const trendDataMap = new Map();
        for (let i = 5; i >= 0; i--) {
            const targetMonthIndex = (currentMonth - i + 12) % 12;
            trendDataMap.set(months[targetMonthIndex], 0);
        }
        paidInvoices.forEach((invoice) => {
            const invoiceMonth = months[new Date(invoice.createdAt).getMonth()];
            if (trendDataMap.has(invoiceMonth)) {
                trendDataMap.set(invoiceMonth, trendDataMap.get(invoiceMonth) + invoice.amount);
            }
        });
        const trendArray = [];
        trendDataMap.forEach((amount, month) => {
            trendArray.push({ month, amount });
        });
        return trendArray;
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map
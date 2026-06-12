import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';
export declare class AnalyticsService {
    private prisma;
    constructor(prisma: PrismaService);
    getDashboardMetrics(userId: string, role: Role): Promise<{
        totalEarnings: number;
        pendingPayments: number;
        completedPayments: number;
        activeClients: number;
        monthlyEarnings: {
            month: string;
            amount: number;
        }[];
        recentInvoices: {
            id: string;
            invoiceNumber: string;
            clientName: string;
            amount: number;
            currency: string;
            status: import("@prisma/client").$Enums.InvoiceStatus;
            date: string;
        }[];
    } | {
        totalSpent: number;
        outstandingInvoices: number;
        completedPayments: number;
        activeFreelancers: number;
        monthlySpending: {
            month: string;
            amount: number;
        }[];
        recentActivity: {
            id: string;
            invoiceNumber: string;
            freelancerName: string;
            amount: number;
            currency: string;
            status: import("@prisma/client").$Enums.InvoiceStatus;
            dueDate: string;
            hasEscrow: boolean;
            escrowStatus: import("@prisma/client").$Enums.EscrowStatus | null;
        }[];
    } | {
        totalTransactions: number;
        activeUsers: number;
        revenue: number;
        disputes: number;
        globalVolumeTrend: {
            month: string;
            amount: number;
        }[];
        recentPayments: {
            id: string;
            stellarHash: string;
            amount: number;
            currency: string;
            network: string;
            timestamp: string;
        }[];
    }>;
    private getFreelancerMetrics;
    private getClientMetrics;
    private getAdminMetrics;
    private groupInvoicesByMonth;
}

/**
 * @fileoverview AnalyticsService compiles dashboard metrics from the database.
 * It computes revenue, dispute counts, and trend volume data for Recharts visualization.
 */
import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role, InvoiceStatus, EscrowStatus } from '@prisma/client';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getDashboardMetrics(userId: string, role: Role) {
    if (role === Role.FREELANCER) {
      return this.getFreelancerMetrics(userId);
    } else if (role === Role.CLIENT) {
      return this.getClientMetrics(userId);
    } else if (role === Role.ADMIN) {
      return this.getAdminMetrics();
    } else {
      throw new ForbiddenException('Invalid role for dashboard analytics');
    }
  }

  private async getFreelancerMetrics(userId: string) {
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
      .filter((inv) => inv.status === InvoiceStatus.PAID)
      .reduce((sum, inv) => sum + inv.amount, 0);

    const pendingPayments = invoices
      .filter((inv) => inv.status === InvoiceStatus.SENT)
      .reduce((sum, inv) => sum + inv.amount, 0);

    const completedCount = invoices.filter((inv) => inv.status === InvoiceStatus.PAID).length;

    // Unique clients list
    const clientIds = new Set(invoices.map((inv) => inv.clientId));
    const activeClientsCount = clientIds.size;

    // Group earnings by month for past 6 months
    const monthlyEarnings = this.groupInvoicesByMonth(
      invoices.filter((inv) => inv.status === InvoiceStatus.PAID),
    );

    // Recent invoices mapped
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

  private async getClientMetrics(userId: string) {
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
      .filter((inv) => inv.status === InvoiceStatus.PAID)
      .reduce((sum, inv) => sum + inv.amount, 0);

    const outstandingInvoices = invoices
      .filter((inv) => inv.status === InvoiceStatus.SENT)
      .reduce((sum, inv) => sum + inv.amount, 0);

    const completedCount = invoices.filter((inv) => inv.status === InvoiceStatus.PAID).length;

    const freelancerIds = new Set(invoices.map((inv) => inv.freelancerId));
    const activeFreelancersCount = freelancerIds.size;

    const monthlySpending = this.groupInvoicesByMonth(
      invoices.filter((inv) => inv.status === InvoiceStatus.PAID),
    );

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

  private async getAdminMetrics() {
    const [users, invoices, escrows, transactions] = await Promise.all([
      this.prisma.user.findMany({ select: { role: true } }),
      this.prisma.invoice.findMany({ orderBy: { createdAt: 'desc' } }),
      this.prisma.escrow.findMany(),
      this.prisma.transaction.findMany({ orderBy: { timestamp: 'desc' } }),
    ]);

    const totalTransactions = transactions.length;
    const activeUsers = users.length;
    
    const revenue = invoices
      .filter((inv) => inv.status === InvoiceStatus.PAID)
      .reduce((sum, inv) => sum + inv.amount, 0);

    const disputes = escrows.filter((esc) => esc.status === EscrowStatus.DISPUTED).length;

    // Compile recent payments across the platform
    const recentPayments = transactions.slice(0, 10).map((tx) => ({
      id: tx.id,
      stellarHash: tx.stellarHash,
      amount: tx.amount,
      currency: tx.currency,
      network: tx.network,
      timestamp: tx.timestamp.toLocaleDateString(),
    }));

    // Group global volume
    const globalVolumeTrend = this.groupInvoicesByMonth(
      invoices.filter((inv) => inv.status === InvoiceStatus.PAID),
    );

    return {
      totalTransactions,
      activeUsers,
      revenue,
      disputes,
      globalVolumeTrend,
      recentPayments,
    };
  }

  /**
   * Helpers to compile past 6 months data for Recharts UI
   */
  private groupInvoicesByMonth(paidInvoices: any[]) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    
    // Initialize past 6 months with 0
    const trendDataMap = new Map<string, number>();
    for (let i = 5; i >= 0; i--) {
      const targetMonthIndex = (currentMonth - i + 12) % 12;
      trendDataMap.set(months[targetMonthIndex], 0);
    }

    paidInvoices.forEach((invoice) => {
      const invoiceMonth = months[new Date(invoice.createdAt).getMonth()];
      if (trendDataMap.has(invoiceMonth)) {
        trendDataMap.set(invoiceMonth, trendDataMap.get(invoiceMonth)! + invoice.amount);
      }
    });

    const trendArray: { month: string; amount: number }[] = [];
    trendDataMap.forEach((amount, month) => {
      trendArray.push({ month, amount });
    });

    return trendArray;
  }
}

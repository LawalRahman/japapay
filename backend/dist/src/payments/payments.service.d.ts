import { PrismaService } from '../prisma/prisma.service';
import { StellarService } from '../stellar/stellar.service';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { Role } from '@prisma/client';
export declare class PaymentsService {
    private prisma;
    private stellarService;
    constructor(prisma: PrismaService, stellarService: StellarService);
    verifyPayment(userId: string, role: Role, dto: VerifyPaymentDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        invoiceNumber: string;
        projectName: string;
        description: string | null;
        amount: number;
        currency: string;
        status: import("@prisma/client").$Enums.InvoiceStatus;
        dueDate: Date;
        clientId: string;
        freelancerId: string;
    }>;
    createEscrow(userId: string, role: Role, dto: VerifyPaymentDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        amount: number;
        status: import("@prisma/client").$Enums.EscrowStatus;
        invoiceId: string;
        escrowWallet: string | null;
    }>;
    releaseEscrow(userId: string, role: Role, invoiceId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        invoiceNumber: string;
        projectName: string;
        description: string | null;
        amount: number;
        currency: string;
        status: import("@prisma/client").$Enums.InvoiceStatus;
        dueDate: Date;
        clientId: string;
        freelancerId: string;
    }>;
    disputeEscrow(userId: string, role: Role, invoiceId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        amount: number;
        status: import("@prisma/client").$Enums.EscrowStatus;
        invoiceId: string;
        escrowWallet: string | null;
    }>;
    resolveDispute(userId: string, invoiceId: string, action: 'release' | 'refund'): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        invoiceNumber: string;
        projectName: string;
        description: string | null;
        amount: number;
        currency: string;
        status: import("@prisma/client").$Enums.InvoiceStatus;
        dueDate: Date;
        clientId: string;
        freelancerId: string;
    }>;
    getEscrowAddress(): Promise<{
        address: string;
    }>;
}

import { PaymentsService } from './payments.service';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
export declare class PaymentsController {
    private paymentsService;
    constructor(paymentsService: PaymentsService);
    verifyPayment(req: any, verifyDto: VerifyPaymentDto): Promise<{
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
    createEscrow(req: any, verifyDto: VerifyPaymentDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        amount: number;
        status: import("@prisma/client").$Enums.EscrowStatus;
        invoiceId: string;
        escrowWallet: string | null;
    }>;
    releaseEscrow(req: any, invoiceId: string): Promise<{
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
    disputeEscrow(req: any, invoiceId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        amount: number;
        status: import("@prisma/client").$Enums.EscrowStatus;
        invoiceId: string;
        escrowWallet: string | null;
    }>;
    resolveDispute(req: any, invoiceId: string, action: 'release' | 'refund'): Promise<{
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

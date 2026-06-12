import { PrismaService } from '../prisma/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { Role } from '@prisma/client';
export declare class InvoicesService {
    private prisma;
    constructor(prisma: PrismaService);
    create(userId: string, dto: CreateInvoiceDto): Promise<{
        client: {
            user: {
                id: string;
                name: string;
                email: string;
                password: string;
                role: import("@prisma/client").$Enums.Role;
                country: string;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            userId: string;
            companyName: string;
        };
        freelancer: {
            user: {
                id: string;
                name: string;
                email: string;
                password: string;
                role: import("@prisma/client").$Enums.Role;
                country: string;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            bio: string | null;
            skills: string[];
            walletAddress: string | null;
            portfolioUrl: string | null;
            userId: string;
        };
    } & {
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
    findAll(userId: string, role: Role): Promise<({
        client: {
            user: {
                id: string;
                name: string;
                email: string;
                password: string;
                role: import("@prisma/client").$Enums.Role;
                country: string;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            userId: string;
            companyName: string;
        };
        freelancer: {
            user: {
                id: string;
                name: string;
                email: string;
                password: string;
                role: import("@prisma/client").$Enums.Role;
                country: string;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            bio: string | null;
            skills: string[];
            walletAddress: string | null;
            portfolioUrl: string | null;
            userId: string;
        };
    } & {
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
    })[]>;
    findOne(id: string, userId: string, role: Role): Promise<{
        client: {
            user: {
                id: string;
                name: string;
                email: string;
                password: string;
                role: import("@prisma/client").$Enums.Role;
                country: string;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            userId: string;
            companyName: string;
        };
        freelancer: {
            user: {
                id: string;
                name: string;
                email: string;
                password: string;
                role: import("@prisma/client").$Enums.Role;
                country: string;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            bio: string | null;
            skills: string[];
            walletAddress: string | null;
            portfolioUrl: string | null;
            userId: string;
        };
        transaction: {
            id: string;
            amount: number;
            currency: string;
            stellarHash: string;
            senderWallet: string;
            receiverWallet: string;
            network: string;
            timestamp: Date;
            invoiceId: string;
        } | null;
        escrow: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            amount: number;
            status: import("@prisma/client").$Enums.EscrowStatus;
            invoiceId: string;
            escrowWallet: string | null;
        } | null;
    } & {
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
    update(id: string, userId: string, role: Role, dto: UpdateInvoiceDto): Promise<{
        client: {
            user: {
                id: string;
                name: string;
                email: string;
                password: string;
                role: import("@prisma/client").$Enums.Role;
                country: string;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            userId: string;
            companyName: string;
        };
        freelancer: {
            user: {
                id: string;
                name: string;
                email: string;
                password: string;
                role: import("@prisma/client").$Enums.Role;
                country: string;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            bio: string | null;
            skills: string[];
            walletAddress: string | null;
            portfolioUrl: string | null;
            userId: string;
        };
        transaction: {
            id: string;
            amount: number;
            currency: string;
            stellarHash: string;
            senderWallet: string;
            receiverWallet: string;
            network: string;
            timestamp: Date;
            invoiceId: string;
        } | null;
        escrow: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            amount: number;
            status: import("@prisma/client").$Enums.EscrowStatus;
            invoiceId: string;
            escrowWallet: string | null;
        } | null;
    } & {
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
    generatePdf(id: string, userId: string, role: Role): Promise<Buffer>;
}

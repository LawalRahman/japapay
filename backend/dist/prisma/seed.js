"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding database...');
    await prisma.notification.deleteMany();
    await prisma.message.deleteMany();
    await prisma.escrow.deleteMany();
    await prisma.transaction.deleteMany();
    await prisma.invoice.deleteMany();
    await prisma.clientProfile.deleteMany();
    await prisma.freelancerProfile.deleteMany();
    await prisma.user.deleteMany();
    const passwordHash = await bcrypt.hash('Password123', 10);
    const admin = await prisma.user.create({
        data: {
            name: 'Admin AfriPay',
            email: 'admin@afripay.com',
            password: passwordHash,
            role: client_1.Role.ADMIN,
            country: 'Kenya',
        },
    });
    const freelancer = await prisma.user.create({
        data: {
            name: 'Abidemi Mensah',
            email: 'freelancer@afripay.com',
            password: passwordHash,
            role: client_1.Role.FREELANCER,
            country: 'Nigeria',
        },
    });
    const freelancerProfile = await prisma.freelancerProfile.create({
        data: {
            userId: freelancer.id,
            bio: 'Experienced full stack developer specializing in blockchain integrations, specifically Stellar Soroban smart contracts, NestJS, and React.',
            skills: ['React', 'NestJS', 'TypeScript', 'Stellar SDK', 'Prisma', 'TailwindCSS'],
            walletAddress: 'GA5Z3J2YSEAWV627XJPL7K7XQZTYFL37K3QG452KTR67Z5CBE6Y7J66P',
            portfolioUrl: 'https://abidemi.dev',
        },
    });
    const client = await prisma.user.create({
        data: {
            name: 'Sarah Jenkins',
            email: 'client@afripay.com',
            password: passwordHash,
            role: client_1.Role.CLIENT,
            country: 'South Africa',
        },
    });
    const clientProfile = await prisma.clientProfile.create({
        data: {
            userId: client.id,
            companyName: 'GlobalTech Solutions',
        },
    });
    const client2 = await prisma.user.create({
        data: {
            name: 'Kofi Mensah',
            email: 'kofi@ghana-agritech.com',
            password: passwordHash,
            role: client_1.Role.CLIENT,
            country: 'Ghana',
        },
    });
    const clientProfile2 = await prisma.clientProfile.create({
        data: {
            userId: client2.id,
            companyName: 'Ghana AgriTech Ltd',
        },
    });
    const invoicePaid = await prisma.invoice.create({
        data: {
            invoiceNumber: 'INV-2026-001',
            clientId: clientProfile.id,
            freelancerId: freelancerProfile.id,
            projectName: 'Fintech Landing Page',
            description: 'Design and deployment of Stellar payment landing page.',
            amount: 150.0,
            currency: 'XLM',
            status: client_1.InvoiceStatus.PAID,
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
    });
    await prisma.transaction.create({
        data: {
            invoiceId: invoicePaid.id,
            stellarHash: '1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s0t1u2v3w4x5y6z7a8b9c0d1e2f',
            senderWallet: 'GD6W2XAWYJSPGTLF7N362S43DXZ36QJ2V6H7677X7VWTMLO5226D77ML',
            receiverWallet: freelancerProfile.walletAddress,
            amount: 150.0,
            currency: 'XLM',
            network: 'testnet',
        },
    });
    await prisma.invoice.create({
        data: {
            invoiceNumber: 'INV-2026-002',
            clientId: clientProfile.id,
            freelancerId: freelancerProfile.id,
            projectName: 'Backend REST API',
            description: 'Development of robust NestJS API with Prisma integration.',
            amount: 450.0,
            currency: 'XLM',
            status: client_1.InvoiceStatus.SENT,
            dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        },
    });
    const invoiceEscrow = await prisma.invoice.create({
        data: {
            invoiceNumber: 'INV-2026-003',
            clientId: clientProfile2.id,
            freelancerId: freelancerProfile.id,
            projectName: 'Smart Contract Integration',
            description: 'Integrate Soroban escrow contracts on Stellar Testnet.',
            amount: 800.0,
            currency: 'XLM',
            status: client_1.InvoiceStatus.SENT,
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
    });
    await prisma.escrow.create({
        data: {
            invoiceId: invoiceEscrow.id,
            amount: 800.0,
            status: client_1.EscrowStatus.FUNDED,
            escrowWallet: 'GBESCROWWALLET1234567890ABCDEF1234567890ABCDEF1234567890',
        },
    });
    await prisma.message.createMany({
        data: [
            {
                senderId: client.id,
                receiverId: freelancer.id,
                content: 'Hi Abidemi! We need to design the landing page this week. Can you start tomorrow?',
                createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
            },
            {
                senderId: freelancer.id,
                receiverId: client.id,
                content: 'Hello Sarah. Yes, I can start tomorrow. I will create a project draft and share it with you.',
                createdAt: new Date(Date.now() - 23 * 60 * 60 * 1000),
            },
            {
                senderId: client.id,
                receiverId: freelancer.id,
                content: 'Excellent, I will fund the escrow once the draft is ready!',
                createdAt: new Date(Date.now() - 22 * 60 * 60 * 1000),
            },
        ],
    });
    await prisma.notification.createMany({
        data: [
            {
                userId: freelancer.id,
                title: 'New Client Invoice Requested',
                body: 'Sarah Jenkins from GlobalTech Solutions has requested an invoice for "Backend REST API".',
                isRead: false,
            },
            {
                userId: freelancer.id,
                title: 'Payment Received',
                body: 'Invoice INV-2026-001 has been marked as paid. 150 XLM transferred.',
                isRead: true,
            },
            {
                userId: client2.id,
                title: 'Invoice Created',
                body: 'Abidemi Mensah created invoice INV-2026-003 for 800 XLM.',
                isRead: false,
            },
        ],
    });
    console.log('Seeding complete! Logins:');
    console.log('Admin: admin@afripay.com / Password123');
    console.log('Freelancer: freelancer@afripay.com / Password123');
    console.log('Client: client@afripay.com / Password123');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map
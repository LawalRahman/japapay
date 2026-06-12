import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';
export declare class MessagesService {
    private prisma;
    constructor(prisma: PrismaService);
    sendMessage(senderId: string, receiverId: string, content: string): Promise<{
        sender: {
            id: string;
            name: string;
            role: import("@prisma/client").$Enums.Role;
        };
        receiver: {
            id: string;
            name: string;
            role: import("@prisma/client").$Enums.Role;
        };
    } & {
        id: string;
        createdAt: Date;
        content: string;
        isRead: boolean;
        senderId: string;
        receiverId: string;
    }>;
    getConversation(userId: string, contactId: string): Promise<{
        id: string;
        createdAt: Date;
        content: string;
        isRead: boolean;
        senderId: string;
        receiverId: string;
    }[]>;
    getContacts(userId: string, role: Role): Promise<{
        id: string;
        name: string;
        email: string;
        role: import("@prisma/client").$Enums.Role;
        country: string;
        freelancerProfile: {
            id: string;
            bio: string | null;
            skills: string[];
            walletAddress: string | null;
            portfolioUrl: string | null;
            userId: string;
        } | null;
        clientProfile: {
            id: string;
            userId: string;
            companyName: string;
        } | null;
    }[]>;
}

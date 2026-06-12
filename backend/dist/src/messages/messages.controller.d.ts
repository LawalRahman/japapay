import { MessagesService } from './messages.service';
export declare class MessagesController {
    private messagesService;
    constructor(messagesService: MessagesService);
    getContacts(req: any): Promise<{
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
    getConversation(req: any, contactId: string): Promise<{
        id: string;
        createdAt: Date;
        content: string;
        isRead: boolean;
        senderId: string;
        receiverId: string;
    }[]>;
    sendMessage(req: any, receiverId: string, content: string): Promise<{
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
}

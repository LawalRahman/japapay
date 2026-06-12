import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { MessagesService } from './messages.service';
export declare class MessagesGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private messagesService;
    server: Server;
    private readonly logger;
    private activeConnections;
    constructor(messagesService: MessagesService);
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleSendMessage(client: Socket, data: {
        receiverId: string;
        content: string;
    }): Promise<void>;
    handleTyping(client: Socket, data: {
        receiverId: string;
        isTyping: boolean;
    }): void;
    handleReadReceipt(client: Socket, data: {
        messageId: string;
        senderId: string;
    }): void;
}

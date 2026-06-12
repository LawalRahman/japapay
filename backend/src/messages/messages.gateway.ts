/**
 * @fileoverview MessagesGateway handles WebSockets connections, direct messaging routing, read receipts, and typing indicators via socket.io.
 */
import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { MessagesService } from './messages.service';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class MessagesGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(MessagesGateway.name);

  // Map of userId -> socketId
  private activeConnections = new Map<string, string>();

  constructor(private messagesService: MessagesService) {}

  handleConnection(client: Socket) {
    const userId = client.handshake.query.userId as string;
    if (userId) {
      this.activeConnections.set(userId, client.id);
      this.logger.log(`Client connected: User ID ${userId} -> Socket ID ${client.id}`);
      // Join a personal room for targeted events
      client.join(userId);
    }
  }

  handleDisconnect(client: Socket) {
    for (const [userId, socketId] of this.activeConnections.entries()) {
      if (socketId === client.id) {
        this.activeConnections.delete(userId);
        this.logger.log(`Client disconnected: User ID ${userId}`);
        break;
      }
    }
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { receiverId: string; content: string },
  ) {
    const senderId = client.handshake.query.userId as string;
    if (!senderId) {
      client.emit('error', 'Authentication failed');
      return;
    }

    try {
      const message = await this.messagesService.sendMessage(senderId, data.receiverId, data.content);
      
      // Emit back to sender
      client.emit('messageReceived', message);

      // Emit to receiver if online (via room matching receiverId)
      this.server.to(data.receiverId).emit('messageReceived', message);
    } catch (err) {
      client.emit('error', err.message);
    }
  }

  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { receiverId: string; isTyping: boolean },
  ) {
    const senderId = client.handshake.query.userId as string;
    if (senderId) {
      // Broadcast typing indicator to receiver
      this.server.to(data.receiverId).emit('typingStatus', {
        senderId,
        isTyping: data.isTyping,
      });
    }
  }

  @SubscribeMessage('readReceipt')
  handleReadReceipt(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { messageId: string; senderId: string },
  ) {
    const receiverId = client.handshake.query.userId as string;
    if (receiverId) {
      // Broadcast read notification to the sender
      this.server.to(data.senderId).emit('messageRead', {
        messageId: data.messageId,
        readBy: receiverId,
      });
    }
  }
}

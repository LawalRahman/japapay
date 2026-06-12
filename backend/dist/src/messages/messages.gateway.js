"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var MessagesGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessagesGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const messages_service_1 = require("./messages.service");
const common_1 = require("@nestjs/common");
let MessagesGateway = MessagesGateway_1 = class MessagesGateway {
    messagesService;
    server;
    logger = new common_1.Logger(MessagesGateway_1.name);
    activeConnections = new Map();
    constructor(messagesService) {
        this.messagesService = messagesService;
    }
    handleConnection(client) {
        const userId = client.handshake.query.userId;
        if (userId) {
            this.activeConnections.set(userId, client.id);
            this.logger.log(`Client connected: User ID ${userId} -> Socket ID ${client.id}`);
            client.join(userId);
        }
    }
    handleDisconnect(client) {
        for (const [userId, socketId] of this.activeConnections.entries()) {
            if (socketId === client.id) {
                this.activeConnections.delete(userId);
                this.logger.log(`Client disconnected: User ID ${userId}`);
                break;
            }
        }
    }
    async handleSendMessage(client, data) {
        const senderId = client.handshake.query.userId;
        if (!senderId) {
            client.emit('error', 'Authentication failed');
            return;
        }
        try {
            const message = await this.messagesService.sendMessage(senderId, data.receiverId, data.content);
            client.emit('messageReceived', message);
            this.server.to(data.receiverId).emit('messageReceived', message);
        }
        catch (err) {
            client.emit('error', err.message);
        }
    }
    handleTyping(client, data) {
        const senderId = client.handshake.query.userId;
        if (senderId) {
            this.server.to(data.receiverId).emit('typingStatus', {
                senderId,
                isTyping: data.isTyping,
            });
        }
    }
    handleReadReceipt(client, data) {
        const receiverId = client.handshake.query.userId;
        if (receiverId) {
            this.server.to(data.senderId).emit('messageRead', {
                messageId: data.messageId,
                readBy: receiverId,
            });
        }
    }
};
exports.MessagesGateway = MessagesGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], MessagesGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('sendMessage'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], MessagesGateway.prototype, "handleSendMessage", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('typing'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], MessagesGateway.prototype, "handleTyping", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('readReceipt'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], MessagesGateway.prototype, "handleReadReceipt", null);
exports.MessagesGateway = MessagesGateway = MessagesGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: '*',
        },
    }),
    __metadata("design:paramtypes", [messages_service_1.MessagesService])
], MessagesGateway);
//# sourceMappingURL=messages.gateway.js.map
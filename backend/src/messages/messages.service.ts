/**
 * @fileoverview MessagesService acts as the storage driver for user-to-user messages.
 */
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  async sendMessage(senderId: string, receiverId: string, content: string) {
    // 1. Verify receiver exists
    const receiver = await this.prisma.user.findUnique({
      where: { id: receiverId },
    });

    if (!receiver) {
      throw new NotFoundException('Receiver user not found');
    }

    // 2. Create message in DB
    const message = await this.prisma.message.create({
      data: {
        senderId,
        receiverId,
        content,
      },
      include: {
        sender: { select: { id: true, name: true, role: true } },
        receiver: { select: { id: true, name: true, role: true } },
      },
    });

    // 3. Create a chat notification if they are offline (or just standard in-app notification)
    await this.prisma.notification.create({
      data: {
        userId: receiverId,
        title: 'New Message',
        body: `${message.sender.name} sent you a message: "${content.substring(0, 40)}${content.length > 40 ? '...' : ''}"`,
      },
    });

    return message;
  }

  async getConversation(userId: string, contactId: string) {
    // Mark messages from contactId to userId as read
    await this.prisma.message.updateMany({
      where: {
        senderId: contactId,
        receiverId: userId,
        isRead: false,
      },
      data: { isRead: true },
    });

    return this.prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId, receiverId: contactId },
          { senderId: contactId, receiverId: userId },
        ],
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  /**
   * Retrieves list of users that have conversed with this user,
   * plus other users of the opposite role they can talk to.
   */
  async getContacts(userId: string, role: Role) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Retrieve users of the opposite role
    const targetRole = role === Role.CLIENT ? Role.FREELANCER : Role.CLIENT;

    return this.prisma.user.findMany({
      where: {
        role: targetRole,
        id: { not: userId },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        country: true,
        freelancerProfile: true,
        clientProfile: true,
      },
    });
  }
}

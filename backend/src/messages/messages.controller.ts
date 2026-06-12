/**
 * @fileoverview MessagesController provides rest logging of communication histories.
 */
import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Messages')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('messages')
export class MessagesController {
  constructor(private messagesService: MessagesService) {}

  @Get('contacts')
  @ApiOperation({ summary: 'Get list of contacts' })
  @ApiResponse({ status: 200, description: 'List of potential chat contacts returned.' })
  async getContacts(@Request() req: any) {
    return this.messagesService.getContacts(req.user.id, req.user.role);
  }

  @Get('conversation/:contactId')
  @ApiOperation({ summary: 'Get conversation history' })
  @ApiResponse({ status: 200, description: 'Message logs for the conversation.' })
  async getConversation(@Request() req: any, @Param('contactId') contactId: string) {
    return this.messagesService.getConversation(req.user.id, contactId);
  }

  @Post()
  @ApiOperation({ summary: 'Send a message via HTTP' })
  @ApiResponse({ status: 201, description: 'Message sent and persisted.' })
  async sendMessage(
    @Request() req: any,
    @Body('receiverId') receiverId: string,
    @Body('content') content: string,
  ) {
    return this.messagesService.sendMessage(req.user.id, receiverId, content);
  }
}

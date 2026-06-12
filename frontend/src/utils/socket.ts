/**
 * @fileoverview socket.ts initializes and configures the WebSocket client socket connection for messaging.
 */
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

let socket: Socket | null = null;

export const getSocket = (userId?: string): Socket => {
  if (!socket && userId) {
    socket = io(SOCKET_URL, {
      query: { userId },
      autoConnect: true,
      transports: ['websocket'],
    });
    console.log(`Socket client initialized for user: ${userId}`);
  }
  return socket as Socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log('Socket client disconnected.');
  }
};

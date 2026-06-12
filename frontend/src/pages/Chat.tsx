/**
 * @fileoverview Chat.tsx renders the real-time chat user interface with WebSockets and active typing indicators.
 */
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { getSocket } from '../utils/socket';
import {
  MessageSquare,
  Send,
  Check,
  CheckCheck,
} from 'lucide-react';

export const Chat: React.FC = () => {
  const { user } = useAuth();
  const [contacts, setContacts] = useState<any[]>([]);
  const [activeContact, setActiveContact] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  
  // Real-time Gateway States
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<any>(null);

  // Load Contacts
  useEffect(() => {
    if (!user) return;
    const fetchContacts = async () => {
      try {
        const res = await api.get('/messages/contacts');
        setContacts(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchContacts();
  }, [user]);

  // Load conversation when active contact changes
  useEffect(() => {
    if (!user || !activeContact) return;
    
    const fetchConversation = async () => {
      try {
        const res = await api.get(`/messages/conversation/${activeContact.id}`);
        setMessages(res.data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchConversation();

    // Trigger read receipt on connect
    const socket = getSocket(user.id);
    
    // Listen to incoming messages
    socket.on('messageReceived', (message: any) => {
      // Append if message relates to active contact
      const isFromActive = message.senderId === activeContact.id && message.receiverId === user.id;
      const isToActive = message.senderId === user.id && message.receiverId === activeContact.id;
      
      if (isFromActive || isToActive) {
        setMessages((prev) => [...prev, message]);
        
        if (isFromActive) {
          // Send read receipt
          socket.emit('readReceipt', { messageId: message.id, senderId: activeContact.id });
        }
      }
    });

    // Listen to typing status
    socket.on('typingStatus', (data: { senderId: string; isTyping: boolean }) => {
      if (data.senderId === activeContact.id) {
        setTypingUser(data.isTyping ? activeContact.name : null);
      }
    });

    // Listen to read receipts
    socket.on('messageRead', (data: { messageId: string }) => {
      setMessages((prev) =>
        prev.map((msg) => (msg.id === data.messageId ? { ...msg, isRead: true } : msg)),
      );
    });

    return () => {
      socket.off('messageReceived');
      socket.off('typingStatus');
      socket.off('messageRead');
    };
  }, [user, activeContact]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  // Key press typing emit trigger
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    if (!user || !activeContact) return;

    const socket = getSocket(user.id);
    
    // Emit typing true
    if (!isTyping) {
      setIsTyping(true);
      socket.emit('typing', { receiverId: activeContact.id, isTyping: true });
    }

    // Reset typing status after timeout
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      socket.emit('typing', { receiverId: activeContact.id, isTyping: false });
    }, 1500);
  };

  // Send Message Submit
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !user || !activeContact) return;

    const socket = getSocket(user.id);

    // Emit send event via socket gateway
    socket.emit('sendMessage', {
      receiverId: activeContact.id,
      content: inputText.trim(),
    });

    // Clear typing timeout and emit typing false
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    setIsTyping(false);
    socket.emit('typing', { receiverId: activeContact.id, isTyping: false });

    setInputText('');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl h-[calc(100vh-120px)] flex shadow-sm overflow-hidden animate-fade-in relative z-20">
      {/* CONTACTS SIDEBAR */}
      <div className="w-80 border-r border-slate-200 flex flex-col h-full bg-slate-50/50 flex-shrink-0">
        <div className="p-4 border-b border-slate-200 bg-white">
          <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-1.5">
            <MessageSquare className="h-4.5 w-4.5 text-purple-600" />
            <span>Active Conversations</span>
          </h3>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 space-y-1 bg-white">
          {contacts.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">No chat contacts available.</div>
          ) : (
            contacts.map((contact) => {
              const isActive = activeContact?.id === contact.id;
              return (
                <div
                  key={contact.id}
                  onClick={() => setActiveContact(contact)}
                  className={`flex items-center space-x-3 p-3 rounded-2xl cursor-pointer transition-all ${
                    isActive
                      ? 'bg-purple-50 border-purple-100 text-purple-900 shadow-sm border'
                      : 'hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <div className="h-9 w-9 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {contact.name.charAt(0)}
                  </div>
                  <div className="text-left flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-800 truncate">{contact.name}</div>
                    <div className="text-[10px] text-slate-400 capitalize truncate font-semibold">
                      {contact.role === 'CLIENT' ? contact.clientProfile?.companyName : 'Freelance Developer'}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* CHAT CONTAINER */}
      <div className="flex-1 flex flex-col h-full bg-slate-50/30">
        {activeContact ? (
          <>
            {/* Chat Header */}
            <div className="h-16 px-6 border-b border-slate-200 bg-white flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="h-9 w-9 bg-slate-200 rounded-full flex items-center justify-center text-slate-600 font-bold text-sm">
                  {activeContact.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{activeContact.name}</h4>
                  <div className="text-[9px] text-slate-400 font-semibold uppercase">
                    {activeContact.role} &bull; {activeContact.country}
                  </div>
                </div>
              </div>
            </div>

            {/* Chat Messages Logs */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((msg) => {
                const isMine = msg.senderId === user?.id;
                return (
                  <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] space-y-1 flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                          isMine
                            ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-tr-none shadow-sm'
                            : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                        }`}
                      >
                        {msg.content}
                      </div>
                      
                      <div className="flex items-center space-x-1 text-[9px] text-slate-400 pr-1">
                        <span>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {isMine && (
                          msg.isRead ? (
                            <CheckCheck className="h-3 w-3 text-purple-600" />
                          ) : (
                            <Check className="h-3 w-3 text-slate-300" />
                          )
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {/* Typing indicator bubble */}
              {typingUser && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 px-4 py-2.5 rounded-2xl rounded-tl-none text-[10px] text-slate-400 font-medium italic animate-pulse">
                    {typingUser} is typing...
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Footer Input */}
            <form onSubmit={handleSendMessage} className="h-16 px-6 border-t border-slate-200 bg-white flex items-center space-x-3">
              <input
                type="text"
                placeholder="Type your message here..."
                value={inputText}
                onChange={handleInputChange}
                className="flex-1 px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent text-xs text-slate-700 bg-slate-50"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-2.5 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white rounded-xl shadow-md disabled:opacity-50 transition-all cursor-pointer"
              >
                <Send className="h-4.5 w-4.5" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center space-y-3">
            <div className="h-12 w-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
              <MessageSquare className="h-6 w-6" />
            </div>
            <div className="text-xs text-slate-400">Select an active contact to open the conversation gateway.</div>
          </div>
        )}
      </div>
    </div>
  );
};

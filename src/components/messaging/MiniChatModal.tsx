import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/registry/new-york-v4/ui/card';
import { Button } from '@/registry/new-york-v4/ui/button';
import { Input } from '@/registry/new-york-v4/ui/input';
import { ScrollArea } from '@/registry/new-york-v4/ui/scroll-area';
import { Badge } from '@/registry/new-york-v4/ui/badge';
import { Tabs, TabsContent } from '@/registry/new-york-v4/ui/tabs';
import { Minimize2, MessageSquare, Bot, X, Send } from 'lucide-react';
import type { Conversation, Message, User } from '@/api/messagingService';
import { getConversations, getConversationMessages, sendMessage } from '@/api/messagingService';
import type { WebSocketMessage, ChatMessage } from '@/api/websocketService';
import { webSocketService } from '@/api/websocketService';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface MiniChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab: 'chat' | 'ai';
  onUnreadCountChange: (count: number) => void;
}

export const MiniChatModal: React.FC<MiniChatModalProps> = ({
  isOpen,
  onClose,
  initialTab,
  onUnreadCountChange,
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'chat' | 'ai'>(initialTab);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Handle incoming WebSocket messages
  const handleIncomingMessage = useCallback((message: WebSocketMessage) => {
    if (message.type === 'chat_message' && 'sender' in message) {
      const chatMessage = message as ChatMessage;
      setMessages(prev => {
        if (prev.some(m => m.id === chatMessage.id)) return prev;
        return [...prev, {
          id: chatMessage.id,
          sender: {
            ...chatMessage.sender,
            username: chatMessage.sender.username || '',
            last_name: chatMessage.sender.last_name || ''
          },
          content: chatMessage.content,
          message_type: chatMessage.message_type as 'text' | 'file' | 'task',
          created_at: chatMessage.created_at,
          is_read: chatMessage.is_read
        }];
      });
      
      // Notify parent component about new unread messages if needed
      const userId = user?.id ? (typeof user.id === 'string' ? parseInt(user.id, 10) : user.id) : null;
      if (userId && chatMessage.sender.id !== userId) {
        onUnreadCountChange(1);
      }
    } else if (message.type === 'message_read') {
      setMessages(prev => 
        prev.map(msg => 
          message.message_ids.includes(msg.id) 
            ? { ...msg, is_read: true } 
            : msg
        )
      );
    }
  }, [user?.id, onUnreadCountChange]);

  // Load conversations on mount
  useEffect(() => {
    if (isOpen) {
      const fetchConversations = async () => {
        try {
          const data = await getConversations();
          setConversations(data);
          if (data.length > 0 && !selectedConversation) {
            setSelectedConversation(data[0]);
          }
        } catch (error) {
          toast.error('Failed to load conversations');
        }
      };
      fetchConversations();
    }
  }, [isOpen, selectedConversation]);

  // Connect to WebSocket when conversation is selected
  useEffect(() => {
    if (selectedConversation && isOpen) {
      try {
        webSocketService.connectToChat(selectedConversation.id, handleIncomingMessage);
      } catch (error) {
        console.log('Chat WebSocket connection skipped - not supported by server');
      }

      return () => {
        webSocketService.disconnectFromChat();
      };
    }
  }, [selectedConversation, isOpen, handleIncomingMessage, user?.id]);

  // Load messages when conversation changes
  useEffect(() => {
    if (selectedConversation && isOpen) {
      let isMounted = true;
      
      const loadMessages = async () => {
        try {
          setIsLoading(true);
          const data = await getConversationMessages(selectedConversation.id);
          if (isMounted) {
            setMessages(data);
          }
        } catch (error) {
          console.error('Failed to load messages:', error);
          toast.error('Failed to load messages');
        } finally {
          if (isMounted) {
            setIsLoading(false);
          }
        }
      };
      
      loadMessages();
    }
  }, [selectedConversation, isOpen]);

  // Mark messages as read when opening the chat
  useEffect(() => {
    if (isOpen && selectedConversation && messages.length > 0 && user?.id) {
      // Ensure the user ID is a number
      const userId = typeof user.id === 'string' ? parseInt(user.id, 10) : user.id;
      
      const unreadMessages = messages
        .filter(msg => !msg.is_read && msg.sender.id !== userId)
        .map(msg => msg.id);
        
      if (unreadMessages.length > 0) {
        webSocketService.markMessagesAsRead(unreadMessages, selectedConversation.id, userId);
      }
    }
  }, [isOpen, selectedConversation, messages, user?.id]);

  useEffect(() => {
    if (!isMinimized && messages.length > 0) {
      scrollToBottom();
    }
  }, [messages, isMinimized]);

  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const formatMessageTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return format(date, 'HH:mm', { locale: fr });
    } else {
      return format(date, 'dd/MM', { locale: fr });
    }
  };

  // Handle sending a message
  const handleSendMessage = useCallback(async () => {
    if (!newMessage.trim() || !selectedConversation || isLoading || !user?.id) return;
    
    try {
      setIsLoading(true);
      const message = await sendMessage(selectedConversation.id, newMessage);
      
      // Update local state with the sent message
      setMessages(prev => [...prev, message]);
      setNewMessage('');
      
      // Scroll to bottom after sending a message
      setTimeout(() => {
        scrollToBottom();
      }, 100);
      
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message');
    } finally {
      setIsLoading(false);
    }
  }, [newMessage, selectedConversation, isLoading, user?.id]);

  const handleKeyPress = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }, [handleSendMessage]);

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-20 right-6 z-50">
      <Card className={`w-96 ${isMinimized ? 'h-14' : 'h-[500px]'} shadow-2xl flex flex-col`}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2">
              {activeTab === 'chat' ? (
                <MessageSquare className="h-4 w-4" />
              ) : (
                <Bot className="h-4 w-4" />
              )}
              {activeTab === 'chat' ? 'Messages' : 'Assistant IA'}
              {activeTab === 'chat' && selectedConversation && (
                <span className="text-xs font-normal text-muted-foreground">
                  {selectedConversation.other_user.first_name}
                </span>
              )}
            </CardTitle>
            <div className="flex items-center gap-1">
              <Button
                onClick={() => setIsMinimized(!isMinimized)}
                size="icon"
                variant="ghost"
                className="h-6 w-6"
              >
                <Minimize2 className="h-3 w-3" />
              </Button>
              <Button
                onClick={onClose}
                size="icon"
                variant="ghost"
                className="h-6 w-6"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>

          {!isMinimized && activeTab === 'chat' && (
            <div className="flex gap-1 mt-2">
              {conversations.slice(0, 3).map((conversation) => (
                <Button
                  key={conversation.id}
                  onClick={() => setSelectedConversation(conversation)}
                  size="sm"
                  variant={selectedConversation?.id === conversation.id ? "default" : "outline"}
                  className="text-xs px-2 py-1 h-6"
                >
                  {conversation.other_user.first_name}
                  {conversation.unread_count > 0 && (
                    <Badge variant="destructive" className="ml-1 h-4 w-4 text-xs p-0">
                      {conversation.unread_count}
                    </Badge>
                  )}
                </Button>
              ))}
              {conversations.length > 3 && (
                <Button size="sm" variant="outline" className="text-xs px-2 py-1 h-6">
                  +{conversations.length - 3}
                </Button>
              )}
            </div>
          )}
        </CardHeader>

        {!isMinimized && selectedConversation && (
          <CardContent className="p-0 flex flex-col h-[calc(100%-80px)]">
            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'chat' | 'ai')}>
              <TabsContent value="chat" className="flex-1 flex flex-col m-0">
                <div className="flex-1 flex flex-col">
                  <ScrollArea className="flex-1 p-3">
                    <div className="space-y-2">
                      {messages.slice(-10).map((message) => (
                        <div
                          key={message.id}
                          className={`flex gap-2 ${message.sender.id === (user?.id ? (typeof user.id === 'string' ? parseInt(user.id, 10) : user.id) : null) ? 'justify-end' : 'justify-start'}`}
                        >
                          {message.sender.id !== (user?.id ? (typeof user.id === 'string' ? parseInt(user.id, 10) : user.id) : null) && (
                            <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-xs">
                              {message.sender.first_name?.[0] || 'U'}
                            </div>
                          )}
                          <div
                            className={`max-w-[80%] rounded-lg px-4 py-2 ${
                              message.sender.id === (user?.id ? (typeof user.id === 'string' ? parseInt(user.id, 10) : user.id) : null)
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted'
                            }`}
                          >
                            <p className="text-sm">{message.content}</p>
                            <p className="text-xs opacity-70 mt-1 text-right">
                              {formatMessageTime(message.created_at)}
                            </p>
                          </div>
                        </div>
                      ))}
                      <div ref={messagesEndRef} />
                    </div>
                  </ScrollArea>

                  <div className="border-t p-4">
                    <div className="relative">
                      <Input
                        placeholder="Type a message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={handleKeyPress}
                        disabled={isLoading}
                        className="pr-10"
                      />
                      <Button
                        size="icon"
                        variant="ghost"
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim() || isLoading}
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="ai" className="flex-1 flex flex-col m-0">
                <div className="flex-1 p-4">
                  <div className="text-center">
                    <Bot className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-medium mb-2">AI Assistant</h3>
                    <p className="text-sm text-muted-foreground mb-6">
                      Ask me anything about mentoring, career advice, or anything else on your mind.
                    </p>
                    <div className="space-y-2 text-left">
                      <p className="text-sm font-medium">Try asking:</p>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• How can I improve my resume?</li>
                        <li>• What are some good interview questions to ask?</li>
                        <li>• How do I prepare for a technical interview?</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="border-t p-4">
                  <div className="relative">
                    <Input
                      placeholder="Ask me anything..."
                      className="pr-10"
                      disabled
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                      disabled
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        )}
      </Card>
    </div>
  );
};

export default MiniChatModal;
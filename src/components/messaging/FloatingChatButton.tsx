import React, { useState, useEffect } from 'react';
import { Button } from '@/registry/new-york-v4/ui/button';
import { Badge } from '@/registry/new-york-v4/ui/badge';
import { MessageSquare, Bot, X } from 'lucide-react';
import { MiniChatModal } from './MiniChatModal';
import { getUnreadMessagesCount } from '@/api/messagingService';
import { toast } from 'sonner';

interface FloatingChatButtonProps {
  className?: string;
}

export const FloatingChatButton: React.FC<FloatingChatButtonProps> = ({ className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeTab, setActiveTab] = useState<'chat' | 'ai'>('chat');

  // Load unread count periodically
  useEffect(() => {
    const loadUnreadCount = async () => {
      try {
        const data = await getUnreadMessagesCount();
        setUnreadCount(data.unread_count);
      } catch (error) {
        // Silent error
      }
    };

    loadUnreadCount();
    const interval = setInterval(loadUnreadCount, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const handleOpenChat = () => {
    setIsOpen(true);
    setActiveTab('chat');
  };

  const handleOpenAI = () => {
    setIsOpen(true);
    setActiveTab('ai');
  };

  return (
    <>
      {/* Floating Button */}
      <div className={`fixed bottom-6 right-6 z-50 ${className}`}>
        {isOpen ? (
          <div className="flex flex-col gap-2">
            {/* Close Button */}
            <Button
              onClick={() => setIsOpen(false)}
              size="icon"
              variant="secondary"
              className="h-12 w-12 rounded-full shadow-lg"
            >
              <X className="h-5 w-5" />
            </Button>

            {/* AI Assistant Button */}
            <Button
              onClick={handleOpenAI}
              size="icon"
              variant="secondary"
              className="h-12 w-12 rounded-full shadow-lg bg-purple-600 hover:bg-purple-700"
            >
              <Bot className="h-5 w-5" />
            </Button>

            {/* Chat Button */}
            <div className="relative">
              <Button
                onClick={handleOpenChat}
                size="icon"
                className="h-12 w-12 rounded-full shadow-lg"
              >
                <MessageSquare className="h-5 w-5" />
              </Button>
              {unreadCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 flex items-center justify-center text-xs"
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Badge>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {/* AI Assistant Button */}
            <Button
              onClick={handleOpenAI}
              size="icon"
              variant="outline"
              className="h-10 w-10 rounded-full shadow-lg bg-purple-600 hover:bg-purple-700 border-purple-600"
            >
              <Bot className="h-4 w-4 text-white" />
            </Button>

            {/* Main Chat Button */}
            <div className="relative">
              <Button
                onClick={handleOpenChat}
                size="icon"
                className="h-12 w-12 rounded-full shadow-lg"
              >
                <MessageSquare className="h-5 w-5" />
              </Button>
              {unreadCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 flex items-center justify-center text-xs"
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Badge>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mini Chat Modal */}
      <MiniChatModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        initialTab={activeTab}
        onUnreadCountChange={setUnreadCount}
      />
    </>
  );
};
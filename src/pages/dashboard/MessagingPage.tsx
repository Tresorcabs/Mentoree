import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useLocation } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/registry/new-york-v4/ui/scroll-area';
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  MessageSquare,
  Send,
  Paperclip,
  MoreVertical,
  Check,
  CheckCheck,
  Circle,
  Clock,
  AlertCircle,
  Bot,
  User,
  Upload,
  FileText,
  Image,
  File,
  Calendar,
  Plus,
  BookOpen,
  Mic,
  Zap,
  Target,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import type {
  Conversation,
  Message,
  Task,
} from '@/api/messagingService';
import {
  getConversations,
  getConversationMessages,
  sendMessage,
  getTasks,
  createTask,
  updateTask,
  getUnreadMessagesCount,
} from '@/api/messagingService';
import { webSocketService } from '@/api/websocketService';
import { format, isSameDay, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

const MessagingPage: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'chat' | 'tasks'>('chat');
  const [userStatuses, setUserStatuses] = useState<Record<number, boolean>>({});
  const [statusPollingInterval, setStatusPollingInterval] = useState<NodeJS.Timeout | null>(null);
  const [messagePollingInterval, setMessagePollingInterval] = useState<NodeJS.Timeout | null>(null);

  // Task update modal state
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [updateForm, setUpdateForm] = useState({
    status: '',
    proof_description: '',
    proof_file: null as File | null,
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // New feature modals state
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
  const [isShareResourceModalOpen, setIsShareResourceModalOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<Blob | null>(null);

  // Schedule meeting form
  const [scheduleForm, setScheduleForm] = useState({
    title: '',
    date: '',
    time: '',
    duration: '60',
    description: '',
  });

  // Create task form
  const [createTaskForm, setCreateTaskForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    due_date: '',
  });

  // Share resource form
  const [shareResourceForm, setShareResourceForm] = useState({
    title: '',
    url: '',
    description: '',
    category: 'article',
  });

  // Load conversations on mount
  useEffect(() => {
    loadConversations();
    loadUnreadCount();
    loadInitialUserStatuses();

    // Connect to status updates (will be disabled if WebSockets aren't supported)
    try {
      webSocketService.connectToStatus();
    } catch (error) {
      console.log('Status WebSocket connection skipped - not supported by server');
      // Start HTTP polling for status updates
      startStatusPolling();
    }

    return () => {
      webSocketService.disconnectFromChat();
      webSocketService.disconnectFromStatus();
      stopStatusPolling();
    };
  }, []);

  // Load messages when conversation changes
  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id);
      loadTasks(selectedConversation.id);

      // Stop any existing message polling
      stopMessagePolling();

      // Try to connect to chat room
      try {
        webSocketService.connectToChat(selectedConversation.id, (wsMessage) => {
          // Convert WebSocketMessage to Message type
          const message: Message = {
            id: wsMessage.id,
            sender: wsMessage.sender,
            message_type: wsMessage.message_type || 'text',
            content: wsMessage.content,
            created_at: wsMessage.created_at || new Date().toISOString(),
            is_read: wsMessage.is_read || false,
            // Add any other required fields from wsMessage with proper fallbacks
            ...wsMessage
          };

          // Handle incoming messages
          setMessages(prev => {
            // Avoid duplicates
            if (prev.some(m => m.id === message.id)) return prev;
            return [...prev, message];
          });
        });
      } catch (error) {
        console.log('Chat WebSocket connection failed - starting HTTP polling');
        // Start HTTP polling for messages
        startMessagePolling(selectedConversation.id);
      }
    } else {
      webSocketService.disconnectFromChat();
      stopMessagePolling();
    }

    // Cleanup function
    return () => {
      stopMessagePolling();
    };
  }, [selectedConversation]);

  // Listen for real-time updates
  useEffect(() => {
    const handleNewMessage = (event: CustomEvent) => {
      const { message } = event.detail;
      setMessages(prev => {
        // Avoid duplicates
        if (prev.some(m => m.id === message.id)) return prev;
        return [...prev, message];
      });

      // Update conversation's last message
      setConversations(prev =>
        prev.map(conv =>
          conv.id === message.conversation
            ? { ...conv, last_message: message, updated_at: message.created_at }
            : conv
        )
      );
    };

    const handleConversationHistory = (event: CustomEvent) => {
      const { messages: historyMessages } = event.detail;
      setMessages(historyMessages);
    };

    const handleOnlineUsers = (event: CustomEvent) => {
      const { users } = event.detail;
      const statusMap: Record<number, boolean> = {};
      users.forEach((status: any) => {
        statusMap[status.user.id] = status.is_online;
      });
      setUserStatuses(statusMap);
    };

    const handleUserOnline = (event: CustomEvent) => {
      const { user } = event.detail;
      setUserStatuses(prev => ({ ...prev, [user.id]: true }));
    };

    const handleUserOffline = (event: CustomEvent) => {
      const { user } = event.detail;
      setUserStatuses(prev => ({ ...prev, [user.id]: false }));
    };

    const handleWebSocketNotSupported = (event: CustomEvent) => {
      console.log('WebSocket not supported - falling back to HTTP polling');
      // Start HTTP polling if not already started
      if (!statusPollingInterval) {
        startStatusPolling();
      }
    };

    window.addEventListener('newMessage', handleNewMessage as EventListener);
    window.addEventListener('conversationHistory', handleConversationHistory as EventListener);
    window.addEventListener('onlineUsers', handleOnlineUsers as EventListener);
    window.addEventListener('userOnline', handleUserOnline as EventListener);
    window.addEventListener('userOffline', handleUserOffline as EventListener);
    window.addEventListener('websocket_not_supported', handleWebSocketNotSupported as EventListener);

    return () => {
      window.removeEventListener('newMessage', handleNewMessage as EventListener);
      window.removeEventListener('conversationHistory', handleConversationHistory as EventListener);
      window.removeEventListener('onlineUsers', handleOnlineUsers as EventListener);
      window.removeEventListener('userOnline', handleUserOnline as EventListener);
      window.removeEventListener('userOffline', handleUserOffline as EventListener);
      window.removeEventListener('websocket_not_supported', handleWebSocketNotSupported as EventListener);
    };
  }, []);

  // Handle navigation state (when coming from mentor/mentee pages)
  useEffect(() => {
    if (conversations.length > 0 && location.state?.selectedConversationId) {
      const conversationId = location.state.selectedConversationId;
      const conversationToSelect = conversations.find(
        conv => conv.id === conversationId
      );
      if (conversationToSelect) {
        setSelectedConversation(conversationToSelect);
        // Clear the location state to prevent re-selection on re-renders
        window.history.replaceState({}, '', '/dashboard/messages');
      }
    }
  }, [conversations, location.state]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadConversations = async () => {
    try {
      const data = await getConversations();
      setConversations(data);
    } catch (error) {
      console.error('Error loading conversations:', error);
      setConversations([]);
      toast.error('Erreur lors du chargement des conversations');
    }
  };

  const loadMessages = async (conversationId: number) => {
    try {
      const data = await getConversationMessages(conversationId);
      setMessages(data);
    } catch (error) {
      toast.error('Erreur lors du chargement des messages');
    }
  };

  const loadTasks = async (conversationId: number) => {
    try {
      const data = await getTasks(conversationId);
      setTasks(data);
    } catch (error) {
      toast.error('Erreur lors du chargement des tâches');
    }
  };

  const loadUnreadCount = async () => {
    try {
      const data = await getUnreadMessagesCount();
      setUnreadCount(data.unread_count);
    } catch (error) {
      // Silent error
    }
  };

  const loadInitialUserStatuses = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000/api/"}messaging/user-status/list/`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access')}`,
          'Content-Type': 'application/json',
        },
      });
      if (response.ok) {
        const data = await response.json();
        const statusMap: Record<number, boolean> = {};
        data.forEach((status: any) => {
          statusMap[status.user.id] = status.is_online;
        });
        setUserStatuses(statusMap);
      }
    } catch (error) {
      console.error('Error loading initial user statuses:', error);
    }
  };

  // HTTP Polling functions for when WebSockets aren't available
  const startStatusPolling = () => {
    console.log('Starting HTTP polling for user statuses');
    // Poll every 30 seconds for user statuses
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000/api/"}messaging/user-status/list/`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access')}`,
            'Content-Type': 'application/json',
          },
        });
        if (response.ok) {
          const data = await response.json();
          const statusMap: Record<number, boolean> = {};
          data.forEach((status: any) => {
            statusMap[status.user.id] = status.is_online;
          });
          setUserStatuses(statusMap);
        }
      } catch (error) {
        console.error('Error polling user statuses:', error);
      }
    }, 30000); // 30 seconds

    setStatusPollingInterval(interval);
  };

  const stopStatusPolling = () => {
    if (statusPollingInterval) {
      clearInterval(statusPollingInterval);
      setStatusPollingInterval(null);
    }
  };

  const startMessagePolling = (conversationId: number) => {
    console.log('Starting HTTP polling for messages');
    // Poll every 5 seconds for new messages
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:8000/api/"}messaging/conversations/${conversationId}/messages/`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('access')}`,
            'Content-Type': 'application/json',
          },
        });
        if (response.ok) {
          const newMessages = await response.json();
          // Check for new messages
          const latestMessageId = messages.length > 0 ? Math.max(...messages.map(m => m.id)) : 0;
          const newMessagesOnly = newMessages.filter((msg: any) => msg.id > latestMessageId);

          if (newMessagesOnly.length > 0) {
            setMessages(prev => {
              // Avoid duplicates
              const existingIds = new Set(prev.map(m => m.id));
              const uniqueNewMessages = newMessagesOnly.filter((msg: any) => !existingIds.has(msg.id));
              return [...prev, ...uniqueNewMessages];
            });
          }
        }
      } catch (error) {
        console.error('Error polling messages:', error);
      }
    }, 5000); // 5 seconds

    setMessagePollingInterval(interval);
  };

  const stopMessagePolling = () => {
    if (messagePollingInterval) {
      clearInterval(messagePollingInterval);
      setMessagePollingInterval(null);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    setIsLoading(true);
    try {
      await sendMessage(selectedConversation.id, newMessage);
      setNewMessage('');
    } catch (error) {
      toast.error('Erreur lors de l\'envoi du message');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatMessageTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return format(date, 'HH:mm', { locale: fr });
    } else {
      return format(date, 'dd/MM/yyyy HH:mm', { locale: fr });
    }
  };

  const formatMessageContent = (content: string) => {
    if (!content) return '';

    // Handle markdown-like formatting
    return content
      .split('\n')
      .map(line => {
        // Handle bold text **text**
        line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        // Handle italic text *text*
        line = line.replace(/(?<!\*)\*(?!\*)([^*]+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>');
        // Handle emojis and special characters
        return line;
      })
      .join('<br/>');
  };

  const groupMessagesByDate = (messages: Message[]) => {
    const groups: { date: Date; messages: Message[] }[] = [];
    let currentGroup: { date: Date; messages: Message[] } | null = null;

    messages.forEach(message => {
      const messageDate = parseISO(message.created_at);
      const messageDateOnly = new Date(messageDate.getFullYear(), messageDate.getMonth(), messageDate.getDate());

      if (!currentGroup || !isSameDay(currentGroup.date, messageDateOnly)) {
        currentGroup = {
          date: messageDateOnly,
          messages: []
        };
        groups.push(currentGroup);
      }

      currentGroup.messages.push(message);
    });

    return groups;
  };

  const getTaskStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500';
      case 'in_progress': return 'bg-blue-500';
      case 'pending': return 'bg-yellow-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getTaskStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <Check className="h-4 w-4" />;
      case 'in_progress': return <Clock className="h-4 w-4" />;
      case 'pending': return <Circle className="h-4 w-4" />;
      case 'cancelled': return <AlertCircle className="h-4 w-4" />;
      default: return <Circle className="h-4 w-4" />;
    }
  };

  // Task update modal handlers
  const openUpdateModal = (task: Task) => {
    setSelectedTask(task);
    setUpdateForm({
      status: task.status,
      proof_description: task.proof_description || '',
      proof_file: null,
    });
    setIsUpdateModalOpen(true);
    setUploadProgress(0);
  };

  const closeUpdateModal = () => {
    setIsUpdateModalOpen(false);
    setSelectedTask(null);
    setUpdateForm({
      status: '',
      proof_description: '',
      proof_file: null,
    });
    setUploadProgress(0);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUpdateForm(prev => ({ ...prev, proof_file: file }));
    }
  };

  const handleUpdateTask = async () => {
    if (!selectedTask) return;

    // Validation
    if (!updateForm.status) {
      toast.error('Veuillez sélectionner un statut');
      return;
    }

    setIsUpdating(true);
    try {
      const updateData: any = {
        status: updateForm.status,
      };

      if (updateForm.proof_description.trim()) {
        updateData.proof_description = updateForm.proof_description.trim();
      }

      if (updateForm.proof_file) {
        updateData.proof_file = updateForm.proof_file;
      }

      // Simulate progress for file upload
      if (updateForm.proof_file) {
        setUploadProgress(50);
        await new Promise(resolve => setTimeout(resolve, 500));
        setUploadProgress(100);
      }

      const updatedTask = await updateTask(selectedTask.id, updateData);

      // Update tasks list
      setTasks(prev => prev.map(task =>
        task.id === selectedTask.id ? updatedTask : task
      ));

      toast.success('Tâche mise à jour avec succès');
      closeUpdateModal();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour de la tâche');
    } finally {
      setIsUpdating(false);
      setUploadProgress(0);
    }
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'webp':
        return <Image className="h-4 w-4" />;
      case 'pdf':
        return <FileText className="h-4 w-4" />;
      default:
        return <File className="h-4 w-4" />;
    }
  };

  // New feature handlers
  const handleScheduleMeeting = async () => {
    if (!selectedConversation) return;

    const message = `📅 *Réunion planifiée*\n\n**Titre:** ${scheduleForm.title}\n**Date:** ${scheduleForm.date}\n**Heure:** ${scheduleForm.time}\n**Durée:** ${scheduleForm.duration} minutes\n\n${scheduleForm.description}`;
    await sendMessage(selectedConversation.id, message);
    setIsScheduleModalOpen(false);
    setScheduleForm({ title: '', date: '', time: '', duration: '60', description: '' });
    toast.success('Réunion planifiée avec succès');
  };

  const handleCreateTask = async () => {
    if (!selectedConversation) return;

    try {
      // Ensure we're sending the correct data format
      const taskData = {
        conversation_id: selectedConversation.id,
        title: createTaskForm.title,
        description: createTaskForm.description,
        priority: createTaskForm.priority as 'low' | 'medium' | 'high' | 'urgent',
        due_date: createTaskForm.due_date,
        assigned_to: selectedConversation.other_user.id,
      };

      console.log('Creating task with data:', taskData);
      console.log('assigned_to value:', selectedConversation.other_user.id);
      console.log('assigned_to type:', typeof selectedConversation.other_user.id);

      await createTask(taskData);
      const message = `📋 *Nouvelle tâche créée*\n\n**Titre:** ${createTaskForm.title}\n**Description:** ${createTaskForm.description}\n**Priorité:** ${createTaskForm.priority}\n**Échéance:** ${createTaskForm.due_date}`;
      await sendMessage(selectedConversation.id, message);
      setIsCreateTaskModalOpen(false);
      setCreateTaskForm({ title: '', description: '', priority: 'medium', due_date: '' });
      loadTasks(selectedConversation.id);
      toast.success('Tâche créée avec succès');
    } catch (error) {
      toast.error('Erreur lors de la création de la tâche');
    }
  };

  const handleShareResource = async () => {
    if (!selectedConversation) return;

    const message = `📚 *Ressource partagée*\n\n**Titre:** ${shareResourceForm.title}\n**Lien:** ${shareResourceForm.url}\n**Catégorie:** ${shareResourceForm.category}\n\n${shareResourceForm.description}`;
    await sendMessage(selectedConversation.id, message);
    setIsShareResourceModalOpen(false);
    setShareResourceForm({ title: '', url: '', description: '', category: 'article' });
    toast.success('Ressource partagée avec succès');
  };

  const handleQuickTemplate = (template: string) => {
    setNewMessage(template);
  };

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const audioChunks: Blob[] = [];

      mediaRecorder.addEventListener('dataavailable', event => {
        audioChunks.push(event.data);
      });

      mediaRecorder.addEventListener('stop', () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        setRecordedAudio(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      });

      mediaRecorder.start();
      setIsRecording(true);

      // Auto-stop after 30 seconds
      setTimeout(() => {
        if (mediaRecorder.state === 'recording') {
          mediaRecorder.stop();
          setIsRecording(false);
        }
      }, 30000);
    } catch (error) {
      toast.error('Erreur lors de l\'enregistrement audio');
    }
  };

  const stopVoiceRecording = () => {
    setIsRecording(false);
  };

  const sendVoiceMessage = async () => {
    if (!recordedAudio || !selectedConversation) return;

    // Here you would typically upload the audio file and send a message with the file URL
    // For now, we'll just show a placeholder message
    const message = "🎤 Message vocal envoyé";
    await sendMessage(selectedConversation.id, message);
    setRecordedAudio(null);
    toast.success('Message vocal envoyé');
  };

  const quickTemplates = [
    "Bonjour ! Comment allez-vous ?",
    "Excellent travail ! Continuez comme ça.",
    "J'ai besoin d'aide avec cette tâche.",
    "Pouvez-vous m'expliquer cette partie ?",
    "Merci pour votre retour !",
    "Quand pouvons-nous nous rencontrer ?",
    "J'ai terminé cette tâche.",
    "Voici mes progrès cette semaine.",
  ];

  // Filter conversations based on search term
  const filteredConversations = (conversations || []).filter(conversation => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      conversation.other_user.first_name.toLowerCase().includes(searchLower) ||
      conversation.other_user.last_name.toLowerCase().includes(searchLower) ||
      conversation.other_user.username.toLowerCase().includes(searchLower) ||
      (conversation.last_message?.content?.toLowerCase().includes(searchLower))
    );
  });

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          .messages-container::-webkit-scrollbar {
            display: none;
          }
          .messages-container {
            scrollbar-width: none;
            -ms-overflow-style: none;
          }
        `
      }} />
      <div className="flex h-screen gap-4 p-4">
      {/* Conversations Sidebar */}
      <Card className="w-96 flex-shrink-0 h-full mx-2">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Conversations
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-auto">
                {unreadCount}
              </Badge>
            )}
          </CardTitle>
          <div className="pt-2">
            <Input
              placeholder="Rechercher des conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-8"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-full">
            <div className="space-y-1 p-4">
              {filteredConversations.map((conversation) => (
                <div
                  key={conversation.id}
                  onClick={() => setSelectedConversation(conversation)}
                  className={`p-3 rounded-lg cursor-pointer transition-colors max-w-full ${
                    selectedConversation?.id === conversation.id
                      ? 'bg-primary/10 border border-primary/20'
                      : 'hover:bg-muted'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={conversation.other_user.profile_picture} />
                        <AvatarFallback>
                          {conversation.other_user.first_name[0]}{conversation.other_user.last_name[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className={`absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-white ${userStatuses[conversation.other_user.id] ? 'bg-green-500' : 'bg-gray-400'}`} />
                    </div>
                    <div className="flex-1 min-w-0 max-w-full">
                      <div className="flex items-center justify-between max-w-full">
                        <p className="font-medium text-sm truncate max-w-full">
                          {conversation.other_user.first_name} {conversation.other_user.last_name}
                        </p>
                        {conversation.last_message && (
                          <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">
                            {formatMessageTime(conversation.last_message.created_at)}
                          </span>
                        )}
                      </div>
                      {conversation.last_message && (
                        <p className="text-xs text-muted-foreground mt-1 max-w-full overflow-hidden"
                           style={{
                             display: '-webkit-box',
                             WebkitLineClamp: 2,
                             WebkitBoxOrient: 'vertical',
                             lineHeight: '1.2em',
                             maxHeight: '2.4em'
                           }}>
                          {conversation.last_message.content || 'Fichier envoyé'}
                        </p>
                      )}
                      {conversation.unread_count > 0 && (
                        <Badge variant="destructive" className="mt-1 text-xs flex-shrink-0">
                          {conversation.unread_count}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {filteredConversations.length === 0 && (
                <div className="text-center text-muted-foreground py-8">
                  <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>{searchTerm ? 'Aucune conversation trouvée' : 'Aucune conversation'}</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Main Chat Area */}
      <Card className="flex-1 h-full">
        {selectedConversation ? (
          <>
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar>
                      <AvatarImage src={selectedConversation.other_user.profile_picture} />
                      <AvatarFallback>
                        {selectedConversation.other_user.first_name[0]}{selectedConversation.other_user.last_name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-white ${userStatuses[selectedConversation.other_user.id] ? 'bg-green-500' : 'bg-gray-400'}`} />
                  </div>
                  <div>
                    <CardTitle className="text-lg">
                      {selectedConversation.other_user.first_name} {selectedConversation.other_user.last_name}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {selectedConversation.other_user.username}
                    </p>
                  </div>
                </div>
                <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'chat' | 'tasks')}>
                  <TabsList>
                    <TabsTrigger value="chat">Messages</TabsTrigger>
                    <TabsTrigger value="tasks">Tâches</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardHeader>

            <CardContent className="p-0 flex flex-col h-full">
              <Tabs value={activeTab} className="flex-1 flex flex-col">
                <TabsContent value="chat" className="flex-1 flex flex-col m-0">
                  {/* Messages */}
                  <div className="overflow-y-auto messages-container" style={{ height: 'calc(100vh - 280px)' }}>
                    <div className="p-4 space-y-4">
                      {groupMessagesByDate(messages).map((group, groupIndex) => (
                        <div key={`group-${groupIndex}`}>
                          {/* Date Separator */}
                          <div className="flex items-center my-4">
                            <div className="flex-1 h-px bg-border"></div>
                            <div className="bg-muted px-3 py-1 rounded-full mx-4">
                              <span className="text-xs text-muted-foreground">
                                {isSameDay(group.date, new Date())
                                  ? "Aujourd'hui"
                                  : isSameDay(group.date, new Date(Date.now() - 86400000))
                                  ? 'Hier'
                                  : format(group.date, 'EEEE dd MMMM yyyy', { locale: fr })}
                              </span>
                            </div>
                            <div className="flex-1 h-px bg-border"></div>
                          </div>

                          {/* Messages for this date */}
                          {group.messages.map((message) => (
                            <div
                              key={message.id}
                              className={`flex gap-3 ${message.is_mine ? 'justify-end' : 'justify-start'}`}
                            >
                              {!message.is_mine && (
                                <div className="relative">
                                  <Avatar className="h-8 w-8">
                                    <AvatarImage src={message.sender.profile_picture} />
                                    <AvatarFallback>
                                      {message.sender.first_name[0]}{message.sender.last_name[0]}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className={`absolute -bottom-1 -right-1 h-2 w-2 rounded-full border border-white ${userStatuses[message.sender.id] ? 'bg-green-500' : 'bg-gray-400'}`} />
                                </div>
                              )}
                              <div className={`${message.is_mine ? 'order-first' : ''}`}>
                                <div
                                  className={`rounded-lg px-3 py-2 ${
                                    message.is_mine
                                      ? 'bg-primary text-primary-foreground ml-auto'
                                      : 'bg-muted'
                                  }`}
                                >
                                  {message.content && (
                                    <div
                                      className="text-sm whitespace-pre-wrap break-words max-w-xs truncate"
                                      dangerouslySetInnerHTML={{ __html: formatMessageContent(message.content) }}
                                    />
                                  )}
                                  {message.file && (
                                    <div className="mt-2">
                                      <a
                                        href={message.file}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs underline truncate block max-w-full"
                                      >
                                        📎 {message.file_name || 'Fichier'}
                                      </a>
                                    </div>
                                  )}
                                </div>
                                <div className={`flex items-center gap-1 mt-1 text-xs text-muted-foreground ${
                                  message.is_mine ? 'justify-end' : 'justify-start'
                                }`}>
                                  <span>{format(message.created_at, 'HH:mm', { locale: fr })}</span>
                                  {message.is_mine && (
                                    message.is_read ? (
                                      <CheckCheck className="h-3 w-3" />
                                    ) : (
                                      <Check className="h-3 w-3" />
                                    )
                                  )}
                                </div>
                              </div>
                              {message.is_mine && (
                                <div className="relative">
                                  <Avatar className="h-8 w-8">
                                    <AvatarImage src={message.sender.profile_picture} />
                                    <AvatarFallback>
                                      {message.sender.first_name[0]}{message.sender.last_name[0]}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className={`absolute -bottom-1 -right-1 h-2 w-2 rounded-full border border-white ${userStatuses[message.sender.id] ? 'bg-green-500' : 'bg-gray-400'}`} />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ))}
                      <div ref={messagesEndRef} />
                    </div>
                  </div>

                  {/* Message Input */}
                  <div className="p-4 border-t">
                    <div className="flex gap-2 mb-2">
                      <Input
                        placeholder="Tapez votre message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        className="flex-1"
                      />
                      <Button
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim() || isLoading}
                        size="icon"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Additional Action Buttons */}
                    <div className="flex gap-1 flex-wrap">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsScheduleModalOpen(true)}
                        className="h-8 px-2"
                      >
                        <Calendar className="h-3 w-3 mr-1" />
                        Planifier
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsCreateTaskModalOpen(true)}
                        className="h-8 px-2"
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        Tâche
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsShareResourceModalOpen(true)}
                        className="h-8 px-2"
                      >
                        <BookOpen className="h-3 w-3 mr-1" />
                        Ressource
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={isRecording ? stopVoiceRecording : startVoiceRecording}
                        className={`h-8 px-2 ${isRecording ? 'bg-red-500 hover:bg-red-600 text-white' : ''}`}
                      >
                        <Mic className="h-3 w-3 mr-1" />
                        {isRecording ? 'Stop' : 'Audio'}
                      </Button>

                      {recordedAudio && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={sendVoiceMessage}
                          className="h-8 px-2 bg-green-500 hover:bg-green-600 text-white"
                        >
                          <Send className="h-3 w-3 mr-1" />
                          Envoyer Audio
                        </Button>
                      )}

                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" size="sm" className="h-8 px-2">
                            <Zap className="h-3 w-3 mr-1" />
                            Modèles
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64 p-2">
                          <div className="space-y-1">
                            {quickTemplates.map((template, index) => (
                              <Button
                                key={index}
                                variant="ghost"
                                size="sm"
                                className="w-full justify-start text-left h-auto py-2 px-3"
                                onClick={() => handleQuickTemplate(template)}
                              >
                                {template}
                              </Button>
                            ))}
                          </div>
                        </PopoverContent>
                      </Popover>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setNewMessage("🎯 *Objectif défini*\n\nDécrivez votre objectif ici...")}
                        className="h-8 px-2"
                      >
                        <Target className="h-3 w-3 mr-1" />
                        Objectif
                      </Button>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="tasks" className="flex-1 m-0">
                  {/* Tasks */}
                  <ScrollArea className="flex-1 p-4">
                    <div className="space-y-3">
                      {tasks.map((task) => (
                        <Card key={task.id} className="p-3">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <div className={`p-1 rounded-full ${getTaskStatusColor(task.status)}`}>
                                  {getTaskStatusIcon(task.status)}
                                </div>
                                <h4 className="font-medium">{task.title}</h4>
                                <Badge variant="outline" className="text-xs">
                                  {task.priority}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">
                                {task.description}
                              </p>
                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <span>Assigné à: {task.assigned_to.first_name} {task.assigned_to.last_name}</span>
                                {task.due_date && (
                                  <span>Échéance: {format(new Date(task.due_date), 'dd/MM/yyyy', { locale: fr })}</span>
                                )}
                              </div>
                              {task.proof_file && (
                                <div className="mt-3 p-2 bg-muted/50 rounded-md border">
                                  <div className="flex items-center gap-2">
                                    {getFileIcon(task.proof_file)}
                                    <div className="flex-1 min-w-0">
                                      <a
                                        href={task.proof_file}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-primary hover:underline font-medium"
                                      >
                                        Preuve de réalisation
                                      </a>
                                      {task.proof_description && (
                                        <p className="text-xs text-muted-foreground mt-1">
                                          {task.proof_description}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                            {task.can_update && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                  <DropdownMenuItem
                                    onClick={() => openUpdateModal(task)}
                                  >
                                    Modifier
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>
                        </Card>
                      ))}
                      {tasks.length === 0 && (
                        <div className="text-center text-muted-foreground py-8">
                          <AlertCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                          <p>Aucune tâche pour cette conversation</p>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </TabsContent>
              </Tabs>
            </CardContent>
          </>
        ) : (
          <CardContent className="flex items-center justify-center flex-1">
            <div className="text-center text-muted-foreground">
              <MessageSquare className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">Sélectionnez une conversation</h3>
              <p>Choisissez une conversation dans la liste pour commencer à discuter</p>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Task Update Modal */}
      <Dialog open={isUpdateModalOpen} onOpenChange={setIsUpdateModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Modifier la tâche</DialogTitle>
          </DialogHeader>

          {selectedTask && (
            <div className="space-y-4">
              <div>
                <h4 className="font-medium">{selectedTask.title}</h4>
                <p className="text-sm text-muted-foreground">{selectedTask.description}</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Statut</Label>
                <Select
                  id="status"
                  value={updateForm.status}
                  onValueChange={(value) => setUpdateForm(prev => ({ ...prev, status: value }))}
                >
                  <option value="">Sélectionner un statut</option>
                  <option value="pending">En attente</option>
                  <option value="in_progress">En cours</option>
                  <option value="completed">Terminée</option>
                  <option value="cancelled">Annulée</option>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="proof_description">Commentaires (optionnel)</Label>
                <Textarea
                  id="proof_description"
                  placeholder="Ajouter des commentaires sur la tâche..."
                  value={updateForm.proof_description}
                  onChange={(e) => setUpdateForm(prev => ({ ...prev, proof_description: e.target.value }))}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="proof_file">Preuve de réalisation (optionnel)</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="proof_file"
                    type="file"
                    onChange={handleFileChange}
                    accept="image/*,.pdf,.doc,.docx"
                    className="flex-1"
                  />
                  <Upload className="h-4 w-4 text-muted-foreground" />
                </div>
                {updateForm.proof_file && (
                  <p className="text-sm text-muted-foreground">
                    Fichier sélectionné: {updateForm.proof_file.name}
                  </p>
                )}
              </div>

              {uploadProgress > 0 && (
                <div className="space-y-2">
                  <Label>Progression de l'upload</Label>
                  <Progress value={uploadProgress} className="w-full" />
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={closeUpdateModal} disabled={isUpdating}>
              Annuler
            </Button>
            <Button onClick={handleUpdateTask} disabled={isUpdating}>
              {isUpdating ? 'Mise à jour...' : 'Mettre à jour'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Schedule Meeting Modal */}
      <Dialog open={isScheduleModalOpen} onOpenChange={setIsScheduleModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Planifier une réunion</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="meeting_title">Titre de la réunion</Label>
              <Input
                id="meeting_title"
                placeholder="Ex: Revue des progrès"
                value={scheduleForm.title}
                onChange={(e) => setScheduleForm(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="meeting_date">Date</Label>
                <Input
                  id="meeting_date"
                  type="date"
                  value={scheduleForm.date}
                  onChange={(e) => setScheduleForm(prev => ({ ...prev, date: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="meeting_time">Heure</Label>
                <Input
                  id="meeting_time"
                  type="time"
                  value={scheduleForm.time}
                  onChange={(e) => setScheduleForm(prev => ({ ...prev, time: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="meeting_duration">Durée (minutes)</Label>
              <Select
                id="meeting_duration"
                value={scheduleForm.duration}
                onValueChange={(value) => setScheduleForm(prev => ({ ...prev, duration: value }))}
              >
                <option value="30">30 minutes</option>
                <option value="60">1 heure</option>
                <option value="90">1h30</option>
                <option value="120">2 heures</option>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="meeting_description">Description (optionnel)</Label>
              <Textarea
                id="meeting_description"
                placeholder="Détails de la réunion..."
                value={scheduleForm.description}
                onChange={(e) => setScheduleForm(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsScheduleModalOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleScheduleMeeting} disabled={!scheduleForm.title || !scheduleForm.date || !scheduleForm.time}>
              Planifier
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Task Modal */}
      <Dialog open={isCreateTaskModalOpen} onOpenChange={setIsCreateTaskModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Créer une nouvelle tâche</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="task_title">Titre de la tâche</Label>
              <Input
                id="task_title"
                placeholder="Ex: Apprendre React"
                value={createTaskForm.title}
                onChange={(e) => setCreateTaskForm(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="task_description">Description</Label>
              <Textarea
                id="task_description"
                placeholder="Décrivez la tâche en détail..."
                value={createTaskForm.description}
                onChange={(e) => setCreateTaskForm(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="task_priority">Priorité</Label>
                <Select
                  id="task_priority"
                  value={createTaskForm.priority}
                  onValueChange={(value) => setCreateTaskForm(prev => ({ ...prev, priority: value }))}
                >
                  <option value="low">Faible</option>
                  <option value="medium">Moyenne</option>
                  <option value="high">Élevée</option>
                  <option value="urgent">Urgente</option>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="task_due_date">Échéance (optionnel)</Label>
                <Input
                  id="task_due_date"
                  type="date"
                  value={createTaskForm.due_date}
                  onChange={(e) => setCreateTaskForm(prev => ({ ...prev, due_date: e.target.value }))}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateTaskModalOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleCreateTask} disabled={!createTaskForm.title || !createTaskForm.description}>
              Créer la tâche
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Resource Modal */}
      <Dialog open={isShareResourceModalOpen} onOpenChange={setIsShareResourceModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Partager une ressource</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="resource_title">Titre de la ressource</Label>
              <Input
                id="resource_title"
                placeholder="Ex: Guide React complet"
                value={shareResourceForm.title}
                onChange={(e) => setShareResourceForm(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="resource_url">Lien URL</Label>
              <Input
                id="resource_url"
                type="url"
                placeholder="https://..."
                value={shareResourceForm.url}
                onChange={(e) => setShareResourceForm(prev => ({ ...prev, url: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="resource_category">Catégorie</Label>
              <Select
                id="resource_category"
                value={shareResourceForm.category}
                onValueChange={(value) => setShareResourceForm(prev => ({ ...prev, category: value }))}
              >
                <option value="article">Article</option>
                <option value="video">Vidéo</option>
                <option value="course">Cours</option>
                <option value="book">Livre</option>
                <option value="tool">Outil</option>
                <option value="other">Autre</option>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="resource_description">Description (optionnel)</Label>
              <Textarea
                id="resource_description"
                placeholder="Pourquoi recommandez-vous cette ressource ?"
                value={shareResourceForm.description}
                onChange={(e) => setShareResourceForm(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsShareResourceModalOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleShareResource} disabled={!shareResourceForm.title || !shareResourceForm.url}>
              Partager
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
    </>
  );
};

export default MessagingPage;

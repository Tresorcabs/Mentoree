import axios from '@/lib/axios';

export interface User {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  profile_picture?: string;
}

export interface Message {
  id: number;
  sender: User;
  content?: string;
  message_type: 'text' | 'file' | 'task';
  file?: string;
  file_name?: string;
  created_at: string;
  is_read: boolean;
  read_at?: string;
  is_mine?: boolean;
}

export interface Conversation {
  id: number;
  mentor: User;
  mentee: User;
  created_at: string;
  updated_at: string;
  is_active: boolean;
  last_message?: Message;
  unread_count: number;
  other_user: User;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  assigned_by: User;
  assigned_to: User;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: string;
  created_at: string;
  updated_at: string;
  proof_file?: string;
  proof_description?: string;
  completed_at?: string;
  can_update: boolean;
}

export interface UserStatus {
  user: User;
  is_online: boolean;
  last_seen: string;
  current_room?: string;
}

// Conversations
export const getConversations = async (): Promise<Conversation[]> => {
  const response = await axios.get('/messaging/conversations/');
  // Handle paginated response - extract results array
  if (response.data && typeof response.data === 'object' && 'results' in response.data) {
    return response.data.results;
  }
  // Fallback for non-paginated response
  return Array.isArray(response.data) ? response.data : [];
};

export const getConversationMessages = async (conversationId: number): Promise<Message[]> => {
  const response = await axios.get(`/messaging/conversations/${conversationId}/messages/`);
  // Handle paginated response - extract results array
  if (response.data && typeof response.data === 'object' && 'results' in response.data) {
    return response.data.results;
  }
  // Fallback for non-paginated response
  return Array.isArray(response.data) ? response.data : [];
};

export const sendMessage = async (
  conversationId: number,
  content: string,
  messageType: 'text' | 'file' = 'text',
  file?: File
): Promise<Message> => {
  const formData = new FormData();
  formData.append('content', content);
  formData.append('message_type', messageType);
  if (file) {
    formData.append('file', file);
  }

  const response = await axios.post(
    `/messaging/conversations/${conversationId}/send_message/`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data;
};

export const markMessagesAsRead = async (conversationId: number, messageIds?: number[]): Promise<void> => {
  const data = messageIds ? { message_ids: messageIds } : {};
  await axios.post(`/messaging/conversations/${conversationId}/mark-read/`, data);
};

// Tasks
export const getTasks = async (conversationId?: number): Promise<Task[]> => {
  const params = conversationId ? { conversation: conversationId } : {};
  const response = await axios.get('/messaging/tasks/', { params });
  // Handle paginated response - extract results array
  if (response.data && typeof response.data === 'object' && 'results' in response.data) {
    return response.data.results;
  }
  // Fallback for non-paginated response
  return Array.isArray(response.data) ? response.data : [];
};

export const createTask = async (data: {
  conversation_id: number;
  title: string;
  description: string;
  assigned_to: number;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: string;
}): Promise<Task> => {
  const response = await axios.post('/messaging/tasks/', data);
  return response.data;
};

export const updateTask = async (
  taskId: number,
  data: Partial<{
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
    proof_file: File;
    proof_description: string;
  }>
): Promise<Task> => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined) {
      formData.append(key, value instanceof File ? value : value.toString());
    }
  });

  const response = await axios.patch(`/messaging/tasks/${taskId}/`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const deleteTask = async (taskId: number): Promise<void> => {
  await axios.delete(`/messaging/tasks/${taskId}/`);
};

// User Status
export const getUserStatuses = async (): Promise<UserStatus[]> => {
  const response = await axios.get('/messaging/user-status/list/');
  return response.data;
};

export const getUserStatus = async (): Promise<UserStatus> => {
  const response = await axios.get('/messaging/user-status/');
  return response.data;
};

export const updateUserStatus = async (isOnline: boolean): Promise<UserStatus> => {
  const response = await axios.post('/messaging/user-status/', { is_online: isOnline });
  return response.data;
};

// Unread Messages
export const getUnreadMessagesCount = async (): Promise<{ unread_count: number }> => {
  const response = await axios.get('/messaging/unread-count/');
  return response.data;
};
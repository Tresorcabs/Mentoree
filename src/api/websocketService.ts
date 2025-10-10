
export interface WebSocketMessage {
  type: string;
  [key: string]: any;
}

export interface ChatMessage extends WebSocketMessage {
  type: 'chat_message';
  id: number;
  sender: User;
  content: string;
  message_type: string;
  created_at: string;
  is_read: boolean;
}

export interface User {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  profile_picture?: string;
}

export interface AuthMessage extends WebSocketMessage {
  type: 'authenticate';
  token: string;
}

export interface TypingMessage extends WebSocketMessage {
  type: 'typing_start' | 'typing_stop';
  user_id: number;
  conversation_id: number;
  timestamp: string;
}

export interface MessageReadMessage extends WebSocketMessage {
  type: 'mark_read';
  message_ids: number[];
  conversation_id: number;
  user_id: number;
}

class WebSocketService {
  private token: string | null;
  private backendUrl: string;
  private eventHandlers: { [event: string]: ((data: any) => void)[] } = {};
  private conversationId: number | null = null;
  private messageCallbacks: Map<number, (message: WebSocketMessage) => void> = new Map();
  private chatSocket: WebSocket | null = null;
  private statusSocket: WebSocket | null = null;
  private isConnecting: boolean = false;
  private isConnected: boolean = false;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectDelay: number = 1000;
  private webSocketDisabled: boolean = false;

  constructor() {
    this.token = localStorage.getItem('access');
    // Extract backend URL from API base URL
    const apiBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000/api/";
    // Remove '/api/' from the end and replace http with ws
    this.backendUrl = apiBaseUrl.replace('/api/', '').replace(/^http/, 'ws');
  }

  /**
   * Initialize WebSocket service
   */
  connect(): void {
    console.log('WebSocket service initialized');
  }

  /**
   * Register an event handler
   * @param event - Event name to listen for
   * @param handler - Callback function
   */
  on(event: string, handler: (data: any) => void): void {
    if (!this.eventHandlers[event]) {
      this.eventHandlers[event] = [];
    }
    this.eventHandlers[event].push(handler);
  }

  /**
   * Remove an event handler
   * @param event - Event name
   * @param handler - Callback function to remove
   */
  off(event: string, handler: (data: any) => void): void {
    if (this.eventHandlers[event]) {
      this.eventHandlers[event] = this.eventHandlers[event].filter(h => h !== handler);
    }
  }

  /**
   * Emit an event to all registered handlers
   * @param event - Event name
   * @param data - Data to pass to handlers
   */
  private emit(event: string, data: any): void {
    if (this.eventHandlers[event]) {
      this.eventHandlers[event].forEach(handler => handler(data));
    }
  }

  /**
   * Connect to a chat room with message handler
   * @param conversationId - ID of the conversation to connect to
   * @param messageCallback - Callback function to handle incoming messages
   */
  connectToChat(conversationId: number, messageCallback: (message: WebSocketMessage) => void): WebSocket {
    // If WebSockets are disabled, throw an error to indicate they're not available
    if (this.webSocketDisabled) {
      console.log('WebSocket connections are disabled');
      throw new Error('WebSocket connections are disabled');
    }

    this.conversationId = conversationId;
    this.messageCallbacks.set(conversationId, messageCallback);

    if (this.chatSocket?.readyState === WebSocket.OPEN) {
      // If already connected to this conversation, just update the callback
      if (this.conversationId === conversationId) {
        return this.chatSocket;
      }
      // If connected to a different conversation, close the connection
      this.disconnectFromChat();
    }

    // Check if token exists
    if (!this.token) {
      console.error('No authentication token available for WebSocket connection');
      this.emit('error', { message: 'No authentication token available' });
      throw new Error('No authentication token available');
    }

    const wsUrl = `${this.backendUrl}/ws/chat/${conversationId}/?token=${this.token}`;
    console.log('Connecting to WebSocket:', wsUrl);

    // Add connection timeout
    const connectionTimeout = setTimeout(() => {
      if (this.chatSocket && this.chatSocket.readyState === WebSocket.CONNECTING) {
        console.warn('WebSocket connection timeout, closing connection');
        this.chatSocket.close();
      }
    }, 10000); // 10 second timeout

    this.chatSocket = new WebSocket(wsUrl);
    this.isConnecting = true;
    this.isConnected = false;

    this.chatSocket.onopen = () => {
      console.log('WebSocket connection established for conversation', conversationId);
      clearTimeout(connectionTimeout); // Clear the connection timeout
      this.isConnecting = false;
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.emit('connected', { conversationId });

      // Send authentication message if token exists
      if (this.token) {
        this.sendMessage({
          type: 'authenticate',
          token: this.token
        } as AuthMessage);
      }
    };

    this.chatSocket.onmessage = (e) => {
      try {
        const data: WebSocketMessage = JSON.parse(e.data);
        console.log('WebSocket message received:', data);

        // Call the specific callback for this conversation
        const callback = this.messageCallbacks.get(conversationId);
        if (callback) {
          callback(data);
        }

        // Emit event for global listeners
        this.emit(data.type, data);
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
      }
    };

    this.chatSocket.onclose = (e) => {
      console.log('WebSocket connection closed', e);
      clearTimeout(connectionTimeout); // Clear the connection timeout
      this.isConnected = false;
      this.handleReconnect();
    };

    this.chatSocket.onerror = (error) => {
      console.error('WebSocket error:', error);
      clearTimeout(connectionTimeout); // Clear the connection timeout
      console.warn('WebSocket not supported by server. Real-time features will be disabled.');
      this.webSocketDisabled = true; // Disable WebSockets permanently
      this.emit('websocket_not_supported', { message: 'WebSocket server not available' });
      this.isConnected = false;
      this.chatSocket?.close();
    };

    return this.chatSocket;
  }

  /**
   * Disconnect from the current chat
   */
  disconnectFromChat(): void {
    if (this.chatSocket) {
      this.chatSocket.close();
      this.chatSocket = null;
      this.isConnected = false;
      this.isConnecting = false;
      this.conversationId = null;
      console.log('WebSocket disconnected from chat');
    }
  }

  /**
   * Handle reconnection logic
   */
  private handleReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1), 30000); // Exponential backoff with max 30s

      console.log(`Reconnecting in ${delay/1000} seconds... (Attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      this.emit('reconnecting', { attempt: this.reconnectAttempts, maxAttempts: this.maxReconnectAttempts, delay });

      setTimeout(() => {
        if (this.conversationId) {
          const callback = this.messageCallbacks.get(this.conversationId);
          if (callback) {
            this.connectToChat(this.conversationId, callback);
          }
        }
      }, delay);
    } else {
      console.error('Max reconnection attempts reached');
      this.emit('reconnect_failed', { maxAttempts: this.maxReconnectAttempts });
    }
  }

  /**
   * Send a message through the WebSocket
   * @param message - The message to send
   */
  sendMessage(message: WebSocketMessage): void {
    if (!this.chatSocket) {
      console.error('WebSocket is not initialized');
      this.emit('error', { message: 'WebSocket not initialized' });
      return;
    }

    if (this.chatSocket.readyState === WebSocket.OPEN) {
      this.chatSocket.send(JSON.stringify(message));
      this.emit('message_sent', message);
    } else if (this.chatSocket.readyState === WebSocket.CONNECTING) {
      // If still connecting, queue the message
      const checkConnection = setInterval(() => {
        if (this.chatSocket?.readyState === WebSocket.OPEN) {
          clearInterval(checkConnection);
          this.chatSocket.send(JSON.stringify(message));
          this.emit('message_sent', message);
        } else if (this.chatSocket?.readyState === WebSocket.CLOSED) {
          clearInterval(checkConnection);
          console.error('WebSocket connection failed');
          this.emit('error', { message: 'WebSocket connection failed' });
        }
      }, 100);
    } else {
      console.error('WebSocket is not connected');
      this.emit('error', { message: 'WebSocket not connected' });

      // Try to reconnect if we have a conversation ID and callback
      if (this.conversationId) {
        const callback = this.messageCallbacks.get(this.conversationId);
        if (callback) {
          this.connectToChat(this.conversationId, callback);
          // Queue the message to be sent after reconnection
          setTimeout(() => this.sendMessage(message), 1000);
        }
      }
    }
  }

  /**
   * Send a typing indicator
   * @param isTyping - Whether the user is typing or not
   */
  sendTyping(isTyping: boolean, userId: number): void {
    if (!this.conversationId) return;

    this.sendMessage({
      type: isTyping ? 'typing_start' : 'typing_stop',
      user_id: userId,
      conversation_id: this.conversationId,
      timestamp: new Date().toISOString()
    } as TypingMessage);
  }

  /**
   * Mark messages as read
   * @param messageIds - Array of message IDs to mark as read
   * @param conversationId - ID of the conversation
   * @param userId - ID of the user marking messages as read
   */
  markMessagesAsRead(messageIds: number[], conversationId: number, userId: number): void {
    this.sendMessage({
      type: 'mark_read',
      message_ids: messageIds,
      conversation_id: conversationId,
      user_id: userId
    } as MessageReadMessage);
  }

  /**
   * Connect to status updates WebSocket
   * @param statusCallback - Callback function to handle status updates
   */
  connectToStatus(statusCallback?: (message: WebSocketMessage) => void): WebSocket | null {
    // If WebSockets are disabled, don't attempt connection
    if (this.webSocketDisabled) {
      console.log('WebSocket connections are disabled');
      return null;
    }

    if (this.statusSocket?.readyState === WebSocket.OPEN) {
      return this.statusSocket;
    }

    // Check if token exists
    if (!this.token) {
      console.error('No authentication token available for WebSocket connection');
      this.emit('error', { message: 'No authentication token available' });
      return null;
    }

    const wsUrl = `${this.backendUrl}/ws/status/?token=${this.token}`;
    console.log('Connecting to WebSocket:', wsUrl);

    // Add connection timeout
    const connectionTimeout = setTimeout(() => {
      if (this.statusSocket && this.statusSocket.readyState === WebSocket.CONNECTING) {
        console.warn('WebSocket status connection timeout, closing connection');
        this.statusSocket.close();
      }
    }, 10000); // 10 second timeout

    this.statusSocket = new WebSocket(wsUrl);

    this.statusSocket.onopen = () => {
      console.log('WebSocket status connection established');
      clearTimeout(connectionTimeout); // Clear the connection timeout
      this.emit('status_connected', {});

      // Send authentication message if token exists
      if (this.token) {
        this.statusSocket?.send(JSON.stringify({
          type: 'authenticate',
          token: this.token
        }));
      }
    };

    this.statusSocket.onmessage = (e) => {
      try {
        const data: WebSocketMessage = JSON.parse(e.data);
        console.log('WebSocket status message received:', data);

        // Call the specific callback if provided
        if (statusCallback) {
          statusCallback(data);
        }

        // Emit event for global listeners
        this.emit(data.type, data);
      } catch (error) {
        console.error('Error processing WebSocket status message:', error);
      }
    };

    this.statusSocket.onclose = (e) => {
      console.log('WebSocket status connection closed', e);
      clearTimeout(connectionTimeout); // Clear the connection timeout
      this.emit('status_disconnected', {});
    };

    this.statusSocket.onerror = (error) => {
      console.error('WebSocket status error:', error);
      clearTimeout(connectionTimeout); // Clear the connection timeout
      console.warn('WebSocket not supported by server. Real-time features will be disabled.');
      this.webSocketDisabled = true; // Disable WebSockets permanently
      this.emit('websocket_not_supported', { message: 'WebSocket server not available' });
      this.statusSocket?.close();
    };

    return this.statusSocket;
  }

  /**
   * Disconnect from status WebSocket
   */
  disconnectFromStatus(): void {
    if (this.statusSocket) {
      this.statusSocket.close();
      this.statusSocket = null;
      console.log('WebSocket status disconnected');
    }
  }
}

export const webSocketService = new WebSocketService();

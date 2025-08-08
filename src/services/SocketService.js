import { io } from 'socket.io-client';
import NotificationService from './NotificationService';
import { AppState } from 'react-native';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.serverURL = 'http://localhost:3000';
    this.currentUser = null;
    this.messageListeners = new Set();
    this.statusListeners = new Set();
    this.typingListeners = new Set();
    this.appState = AppState.currentState;
    this.currentConversationId = null;
    
    // Monitorar estado do app
    AppState.addEventListener('change', this.handleAppStateChange.bind(this));
  }

  // ==================== CONEXÃO ====================

  connect(userData) {
    if (this.socket && this.isConnected) {
      console.log('Socket já conectado');
      return;
    }

    this.socket = io(this.serverURL, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
    });

    this.currentUser = userData;

    this.socket.on('connect', () => {
      console.log('🔌 Conectado ao servidor');
      this.isConnected = true;
      
      // Fazer login no servidor
      this.socket.emit('user_login', {
        userId: userData.id,
        phone: userData.phone,
        name: userData.name,
      });
    });

    this.socket.on('disconnect', () => {
      console.log('🔌 Desconectado do servidor');
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('❌ Erro de conexão:', error);
      this.isConnected = false;
    });

    this.setupEventListeners();
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.currentUser = null;
    }
  }

  // ==================== EVENT LISTENERS ====================

  setupEventListeners() {
    // Nova mensagem recebida
    this.socket.on('new_message', (data) => {
      console.log('📨 Nova mensagem recebida:', data);
      
      // Mostrar notificação se o app estiver em background ou se não estiver na conversa
      this.handleNewMessageNotification(data);
      
      this.messageListeners.forEach(listener => {
        listener('new_message', data);
      });
    });

    // Mensagem deletada
    this.socket.on('message_deleted', (data) => {
      console.log('🗑️ Mensagem deletada:', data);
      this.messageListeners.forEach(listener => {
        listener('message_deleted', data);
      });
    });

    // Status da mensagem atualizado
    this.socket.on('message_status_update', (data) => {
      this.statusListeners.forEach(listener => {
        listener('status_update', data);
      });
    });

    // Usuário online
    this.socket.on('user_online', (data) => {
      console.log('🟢 Usuário online:', data);
      this.statusListeners.forEach(listener => {
        listener('user_online', data);
      });
    });

    // Usuário offline
    this.socket.on('user_offline', (data) => {
      console.log('🔴 Usuário offline:', data);
      this.statusListeners.forEach(listener => {
        listener('user_offline', data);
      });
    });

    // Usuário digitando
    this.socket.on('user_typing', (data) => {
      this.typingListeners.forEach(listener => {
        listener('typing_start', data);
      });
    });

    // Usuário parou de digitar
    this.socket.on('user_stop_typing', (data) => {
      this.typingListeners.forEach(listener => {
        listener('typing_stop', data);
      });
    });
  }

  // ==================== LISTENERS ====================

  addMessageListener(callback) {
    this.messageListeners.add(callback);
  }

  removeMessageListener(callback) {
    this.messageListeners.delete(callback);
  }

  addStatusListener(callback) {
    this.statusListeners.add(callback);
  }

  removeStatusListener(callback) {
    this.statusListeners.delete(callback);
  }

  addTypingListener(callback) {
    this.typingListeners.add(callback);
  }

  removeTypingListener(callback) {
    this.typingListeners.delete(callback);
  }

  // ==================== AÇÕES ====================

  joinConversation(conversationId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('join_conversation', conversationId);
      console.log(`📱 Entrou na conversa ${conversationId}`);
    }
  }

  leaveConversation(conversationId) {
    if (this.socket && this.isConnected) {
      this.socket.emit('leave_conversation', conversationId);
      console.log(`📱 Saiu da conversa ${conversationId}`);
    }
  }

  startTyping(conversationId) {
    if (this.socket && this.isConnected && this.currentUser) {
      this.socket.emit('typing_start', {
        conversationId,
        userId: this.currentUser.id,
        userName: this.currentUser.name,
      });
    }
  }

  stopTyping(conversationId) {
    if (this.socket && this.isConnected && this.currentUser) {
      this.socket.emit('typing_stop', {
        conversationId,
        userId: this.currentUser.id,
      });
    }
  }

  markMessageAsRead(messageId, conversationId) {
    if (this.socket && this.isConnected && this.currentUser) {
      this.socket.emit('message_read', {
        messageId,
        conversationId,
        userId: this.currentUser.id,
      });
    }
  }

  // ==================== NOTIFICAÇÕES ====================

  handleNewMessageNotification(messageData) {
    // Não mostrar notificação se:
    // 1. App está ativo E usuário está na conversa atual
    // 2. Mensagem é do próprio usuário
    const shouldShowNotification = 
      this.appState !== 'active' || 
      this.currentConversationId !== messageData.conversationId;
    
    if (shouldShowNotification && messageData.senderId !== this.currentUser?.id) {
      NotificationService.showMessageNotification({
        senderId: messageData.senderId,
        senderName: messageData.senderName || 'Usuário',
        content: messageData.content,
        conversationId: messageData.conversationId,
        isGroup: messageData.isGroup || false,
        groupName: messageData.groupName,
        messageType: messageData.type || 'text',
      });
    }
  }

  handleAppStateChange(nextAppState) {
    console.log('📱 App state mudou:', this.appState, '->', nextAppState);
    
    if (this.appState === 'background' && nextAppState === 'active') {
      // App voltou para foreground - limpar badge
      NotificationService.clearBadge();
    }
    
    this.appState = nextAppState;
  }

  setCurrentConversation(conversationId) {
    this.currentConversationId = conversationId;
    console.log('💬 Conversa atual definida:', conversationId);
  }

  clearCurrentConversation() {
    this.currentConversationId = null;
    console.log('💬 Conversa atual limpa');
  }

  // ==================== UTILITÁRIOS ====================

  isSocketConnected() {
    return this.isConnected && this.socket && this.socket.connected;
  }

  getCurrentUser() {
    return this.currentUser;
  }

  // ==================== CLEANUP ====================

  cleanup() {
    AppState.removeEventListener('change', this.handleAppStateChange.bind(this));
    this.disconnect();
  }
}

export default new SocketService();
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

// Configuração das notificações
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

class NotificationService {
  constructor() {
    this.expoPushToken = null;
    this.notificationListener = null;
    this.responseListener = null;
    this.isInitialized = false;
    this.badgeCount = 0;
    this.messageQueue = [];
  }

  // ==================== INICIALIZAÇÃO ====================

  async initialize() {
    if (this.isInitialized) return;

    try {
      // Registrar para notificações push
      this.expoPushToken = await this.registerForPushNotificationsAsync();
      
      // Configurar listeners
      this.setupNotificationListeners();
      
      // Limpar badge ao inicializar
      await this.clearBadge();
      
      this.isInitialized = true;
      console.log('🔔 NotificationService inicializado');
      
      return this.expoPushToken;
    } catch (error) {
      console.error('❌ Erro ao inicializar NotificationService:', error);
      throw error;
    }
  }

  async registerForPushNotificationsAsync() {
    let token;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
        sound: 'default',
      });

      // Canal para mensagens
      await Notifications.setNotificationChannelAsync('messages', {
        name: 'Mensagens',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#25D366',
        sound: 'default',
        description: 'Notificações de novas mensagens',
      });

      // Canal para chamadas
      await Notifications.setNotificationChannelAsync('calls', {
        name: 'Chamadas',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 1000, 500, 1000],
        lightColor: '#FF231F7C',
        sound: 'default',
        description: 'Notificações de chamadas recebidas',
      });
    }

    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        throw new Error('Permissão para notificações negada');
      }
      
      token = (await Notifications.getExpoPushTokenAsync()).data;
      console.log('🔔 Push token:', token);
    } else {
      console.log('⚠️ Deve usar um dispositivo físico para push notifications');
    }

    return token;
  }

  setupNotificationListeners() {
    // Listener para quando uma notificação é recebida
    this.notificationListener = Notifications.addNotificationReceivedListener(notification => {
      console.log('🔔 Notificação recebida:', notification);
      this.handleNotificationReceived(notification);
    });

    // Listener para quando o usuário toca na notificação
    this.responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('👆 Notificação tocada:', response);
      this.handleNotificationResponse(response);
    });
  }

  // ==================== NOTIFICAÇÕES DE MENSAGENS ====================

  async showMessageNotification(messageData) {
    try {
      const { 
        senderId, 
        senderName, 
        senderAvatar, 
        content, 
        conversationId, 
        isGroup = false, 
        groupName = null,
        messageType = 'text' 
      } = messageData;

      // Incrementar badge
      this.badgeCount++;
      await Notifications.setBadgeCountAsync(this.badgeCount);

      // Preparar conteúdo da notificação
      let title = isGroup ? groupName : senderName;
      let body = this.formatMessageContent(content, messageType, senderName, isGroup);
      let subtitle = isGroup ? senderName : null;

      // Configurar a notificação
      const notificationContent = {
        title,
        subtitle,
        body,
        data: {
          type: 'message',
          senderId,
          senderName,
          conversationId,
          isGroup,
          groupName,
          messageType,
        },
        sound: 'default',
        badge: this.badgeCount,
      };

      // Agendar notificação
      await Notifications.scheduleNotificationAsync({
        content: notificationContent,
        trigger: null, // Imediata
        identifier: `message_${conversationId}_${Date.now()}`,
      });

      console.log('🔔 Notificação de mensagem enviada:', title);
    } catch (error) {
      console.error('❌ Erro ao mostrar notificação de mensagem:', error);
    }
  }

  formatMessageContent(content, messageType, senderName, isGroup) {
    let formattedContent = '';

    switch (messageType) {
      case 'text':
        formattedContent = content;
        break;
      case 'image':
        formattedContent = '📷 Foto';
        break;
      case 'video':
        formattedContent = '🎥 Vídeo';
        break;
      case 'audio':
        formattedContent = '🎵 Áudio';
        break;
      case 'document':
        formattedContent = '📄 Documento';
        break;
      case 'location':
        formattedContent = '📍 Localização';
        break;
      default:
        formattedContent = content || 'Nova mensagem';
    }

    // Para grupos, adicionar o nome do remetente
    if (isGroup && messageType === 'text') {
      return `${senderName}: ${formattedContent}`;
    } else if (isGroup) {
      return `${senderName}: ${formattedContent}`;
    }

    return formattedContent;
  }

  // ==================== NOTIFICAÇÕES DE CHAMADAS ====================

  async showCallNotification(callData) {
    try {
      const { 
        callerId, 
        callerName, 
        callType = 'voice', 
        isGroup = false, 
        groupName = null 
      } = callData;

      const isVideo = callType === 'video';
      const title = isGroup ? groupName : callerName;
      const body = isGroup 
        ? `${callerName} está ${isVideo ? 'fazendo videochamada' : 'ligando'} no grupo`
        : `${isVideo ? 'Videochamada' : 'Chamada de voz'} recebida`;

      const notificationContent = {
        title,
        body,
        data: {
          type: 'call',
          callerId,
          callerName,
          callType,
          isGroup,
          groupName,
        },
        sound: 'default',
        priority: 'high',
        categoryIdentifier: 'call',
      };

      await Notifications.scheduleNotificationAsync({
        content: notificationContent,
        trigger: null,
        identifier: `call_${callerId}_${Date.now()}`,
      });

      console.log('📞 Notificação de chamada enviada:', title);
    } catch (error) {
      console.error('❌ Erro ao mostrar notificação de chamada:', error);
    }
  }

  // ==================== NOTIFICAÇÕES DE STATUS ====================

  async showStatusNotification(statusData) {
    try {
      const { userId, userName, statusType = 'text' } = statusData;

      const body = statusType === 'text' 
        ? 'Publicou um novo status'
        : `Publicou um novo status ${statusType === 'image' ? 'com foto' : 'com vídeo'}`;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: userName,
          body,
          data: {
            type: 'status',
            userId,
            userName,
            statusType,
          },
          sound: 'default',
        },
        trigger: null,
        identifier: `status_${userId}_${Date.now()}`,
      });

      console.log('📊 Notificação de status enviada:', userName);
    } catch (error) {
      console.error('❌ Erro ao mostrar notificação de status:', error);
    }
  }

  // ==================== GERENCIAMENTO DE BADGE ====================

  async updateBadgeCount(count) {
    try {
      this.badgeCount = Math.max(0, count);
      await Notifications.setBadgeCountAsync(this.badgeCount);
    } catch (error) {
      console.error('❌ Erro ao atualizar badge:', error);
    }
  }

  async incrementBadge() {
    try {
      this.badgeCount++;
      await Notifications.setBadgeCountAsync(this.badgeCount);
    } catch (error) {
      console.error('❌ Erro ao incrementar badge:', error);
    }
  }

  async clearBadge() {
    try {
      this.badgeCount = 0;
      await Notifications.setBadgeCountAsync(0);
    } catch (error) {
      console.error('❌ Erro ao limpar badge:', error);
    }
  }

  // ==================== HANDLERS ====================

  handleNotificationReceived(notification) {
    const { data } = notification.request.content;
    
    // Aqui você pode adicionar lógica adicional quando uma notificação é recebida
    // Por exemplo, atualizar o estado da aplicação, tocar sons personalizados, etc.
    
    console.log('🔔 Processando notificação recebida:', data?.type);
  }

  handleNotificationResponse(response) {
    const { data } = response.notification.request.content;
    
    // Navegar para a tela apropriada baseado no tipo de notificação
    if (data?.type === 'message') {
      this.navigateToChat(data);
    } else if (data?.type === 'call') {
      this.navigateToCall(data);
    } else if (data?.type === 'status') {
      this.navigateToStatus(data);
    }
  }

  // ==================== NAVEGAÇÃO ====================

  setNavigationRef(navigationRef) {
    this.navigationRef = navigationRef;
  }

  navigateToChat(data) {
    if (!this.navigationRef) return;

    try {
      if (data.isGroup) {
        this.navigationRef.navigate('GroupChat', {
          groupId: data.conversationId,
          groupName: data.groupName,
        });
      } else {
        this.navigationRef.navigate('ChatDetail', {
          contactId: data.senderId,
          contactName: data.senderName,
        });
      }
    } catch (error) {
      console.error('❌ Erro ao navegar para chat:', error);
    }
  }

  navigateToCall(data) {
    if (!this.navigationRef) return;

    try {
      this.navigationRef.navigate('VideoCall', {
        contactId: data.callerId,
        contactName: data.callerName,
        isGroup: data.isGroup,
        groupName: data.groupName,
        isIncoming: true,
        callType: data.callType,
      });
    } catch (error) {
      console.error('❌ Erro ao navegar para chamada:', error);
    }
  }

  navigateToStatus(data) {
    if (!this.navigationRef) return;

    try {
      this.navigationRef.navigate('Status');
    } catch (error) {
      console.error('❌ Erro ao navegar para status:', error);
    }
  }

  // ==================== UTILITÁRIOS ====================

  async cancelAllNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('🔕 Todas as notificações canceladas');
    } catch (error) {
      console.error('❌ Erro ao cancelar notificações:', error);
    }
  }

  async cancelNotification(identifier) {
    try {
      await Notifications.cancelScheduledNotificationAsync(identifier);
      console.log('🔕 Notificação cancelada:', identifier);
    } catch (error) {
      console.error('❌ Erro ao cancelar notificação:', error);
    }
  }

  getExpoPushToken() {
    return this.expoPushToken;
  }

  getBadgeCount() {
    return this.badgeCount;
  }

  // ==================== CLEANUP ====================

  cleanup() {
    if (this.notificationListener) {
      Notifications.removeNotificationSubscription(this.notificationListener);
    }
    if (this.responseListener) {
      Notifications.removeNotificationSubscription(this.responseListener);
    }
    this.isInitialized = false;
    console.log('🧹 NotificationService limpo');
  }
}

export default new NotificationService();
import { mediaDevices, RTCPeerConnection, RTCIceCandidate, RTCSessionDescription } from 'react-native-webrtc';
import SocketService from './SocketService';
import NotificationService from './NotificationService';

class LiveService {
  constructor() {
    this.localStream = null;
    this.peerConnections = new Map(); // Para múltiplos espectadores
    this.isStreaming = false;
    this.isWatching = false;
    this.currentLiveId = null;
    this.viewers = new Map();
    this.liveData = null;
    this.chatMessages = [];
    this.reactions = [];
    
    // Configuração WebRTC
    this.configuration = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    };

    // Listeners para eventos de live
    this.liveListeners = [];
    this.chatListeners = [];
    this.reactionListeners = [];
    this.viewerListeners = [];
  }

  // ==================== INICIALIZAÇÃO ====================

  initialize() {
    this.setupSocketListeners();
  }

  setupSocketListeners() {
    if (!SocketService.socket) return;

    // Eventos de live
    SocketService.socket.on('live_started', this.handleLiveStarted.bind(this));
    SocketService.socket.on('live_ended', this.handleLiveEnded.bind(this));
    SocketService.socket.on('live_viewer_joined', this.handleViewerJoined.bind(this));
    SocketService.socket.on('live_viewer_left', this.handleViewerLeft.bind(this));
    
    // Eventos de chat durante live
    SocketService.socket.on('live_chat_message', this.handleLiveChatMessage.bind(this));
    SocketService.socket.on('live_reaction', this.handleLiveReaction.bind(this));
    
    // Eventos WebRTC para live
    SocketService.socket.on('live_offer', this.handleLiveOffer.bind(this));
    SocketService.socket.on('live_answer', this.handleLiveAnswer.bind(this));
    SocketService.socket.on('live_ice_candidate', this.handleLiveIceCandidate.bind(this));
  }

  // ==================== INICIAR TRANSMISSÃO ====================

  async startLive(liveConfig) {
    try {
      const { title, description, type, targetAudience, isPublic } = liveConfig;

      // Obter stream da câmera
      this.localStream = await mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
          facingMode: 'user'
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      // Criar ID único para a live
      this.currentLiveId = `live_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Configurar dados da live
      this.liveData = {
        id: this.currentLiveId,
        title,
        description,
        type, // 'personal', 'group', 'public'
        targetAudience,
        isPublic,
        startTime: new Date(),
        viewerCount: 0,
        status: 'live'
      };

      // Notificar servidor sobre início da live
      SocketService.socket.emit('start_live', {
        liveId: this.currentLiveId,
        liveData: this.liveData
      });

      this.isStreaming = true;
      this.chatMessages = [];
      this.reactions = [];

      // Notificar listeners
      this.notifyLiveListeners('live_started', {
        liveId: this.currentLiveId,
        localStream: this.localStream,
        liveData: this.liveData
      });

      // Enviar notificações para audiência
      await this.sendLiveNotifications();

      return {
        success: true,
        liveId: this.currentLiveId,
        localStream: this.localStream
      };

    } catch (error) {
      console.error('Erro ao iniciar live:', error);
      return { success: false, error: error.message };
    }
  }

  // ==================== PARAR TRANSMISSÃO ====================

  async stopLive() {
    try {
      if (!this.isStreaming || !this.currentLiveId) return;

      // Fechar todas as conexões peer
      this.peerConnections.forEach((pc, viewerId) => {
        pc.close();
      });
      this.peerConnections.clear();

      // Parar stream local
      if (this.localStream) {
        this.localStream.getTracks().forEach(track => track.stop());
        this.localStream = null;
      }

      // Notificar servidor
      SocketService.socket.emit('end_live', {
        liveId: this.currentLiveId
      });

      // Resetar estado
      const endedLiveId = this.currentLiveId;
      this.isStreaming = false;
      this.currentLiveId = null;
      this.liveData = null;
      this.viewers.clear();

      // Notificar listeners
      this.notifyLiveListeners('live_ended', { liveId: endedLiveId });

      return { success: true };

    } catch (error) {
      console.error('Erro ao parar live:', error);
      return { success: false, error: error.message };
    }
  }

  // ==================== ASSISTIR LIVE ====================

  async joinLive(liveId) {
    try {
      this.currentLiveId = liveId;
      this.isWatching = true;

      // Solicitar para entrar na live
      SocketService.socket.emit('join_live', {
        liveId: liveId
      });

      // Criar peer connection para receber stream
      const peerConnection = new RTCPeerConnection(this.configuration);
      this.peerConnections.set('streamer', peerConnection);

      // Configurar eventos da peer connection
      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          SocketService.socket.emit('live_ice_candidate', {
            liveId: liveId,
            candidate: event.candidate,
            target: 'streamer'
          });
        }
      };

      peerConnection.onaddstream = (event) => {
        this.notifyLiveListeners('remote_stream_added', {
          liveId: liveId,
          remoteStream: event.stream
        });
      };

      return { success: true, liveId: liveId };

    } catch (error) {
      console.error('Erro ao entrar na live:', error);
      return { success: false, error: error.message };
    }
  }

  async leaveLive() {
    try {
      if (!this.isWatching || !this.currentLiveId) return;

      // Fechar peer connection
      const pc = this.peerConnections.get('streamer');
      if (pc) {
        pc.close();
        this.peerConnections.delete('streamer');
      }

      // Notificar servidor
      SocketService.socket.emit('leave_live', {
        liveId: this.currentLiveId
      });

      // Resetar estado
      const leftLiveId = this.currentLiveId;
      this.isWatching = false;
      this.currentLiveId = null;

      // Notificar listeners
      this.notifyLiveListeners('live_left', { liveId: leftLiveId });

      return { success: true };

    } catch (error) {
      console.error('Erro ao sair da live:', error);
      return { success: false, error: error.message };
    }
  }

  // ==================== CHAT DURANTE LIVE ====================

  sendLiveChatMessage(message) {
    if (!this.currentLiveId) return;

    const chatMessage = {
      id: Date.now().toString(),
      liveId: this.currentLiveId,
      message: message,
      timestamp: new Date(),
      sender: SocketService.currentUser
    };

    SocketService.socket.emit('live_chat_message', chatMessage);
  }

  sendLiveReaction(reactionType) {
    if (!this.currentLiveId) return;

    const reaction = {
      id: Date.now().toString(),
      liveId: this.currentLiveId,
      type: reactionType, // 'like', 'love', 'laugh', 'wow', 'sad', 'angry'
      timestamp: new Date(),
      sender: SocketService.currentUser
    };

    SocketService.socket.emit('live_reaction', reaction);
  }

  // ==================== CONTROLES DE TRANSMISSÃO ====================

  async toggleCamera() {
    if (!this.localStream) return false;

    const videoTrack = this.localStream.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      return videoTrack.enabled;
    }
    return false;
  }

  async toggleMicrophone() {
    if (!this.localStream) return false;

    const audioTrack = this.localStream.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      return audioTrack.enabled;
    }
    return false;
  }

  async switchCamera() {
    if (!this.localStream) return;

    const videoTrack = this.localStream.getVideoTracks()[0];
    if (videoTrack && videoTrack._switchCamera) {
      videoTrack._switchCamera();
    }
  }

  // ==================== HANDLERS DE EVENTOS ====================

  handleLiveStarted(data) {
    this.notifyLiveListeners('live_started_notification', data);
    
    // Mostrar notificação se não estiver na tela de live
    NotificationService.showLiveNotification(
      data.streamer.name,
      data.liveData.title || 'iniciou uma transmissão ao vivo',
      data.liveId
    );
  }

  handleLiveEnded(data) {
    this.notifyLiveListeners('live_ended_notification', data);
  }

  handleViewerJoined(data) {
    this.viewers.set(data.viewer.id, data.viewer);
    this.notifyViewerListeners('viewer_joined', data);
  }

  handleViewerLeft(data) {
    this.viewers.delete(data.viewer.id);
    this.notifyViewerListeners('viewer_left', data);
  }

  handleLiveChatMessage(data) {
    this.chatMessages.push(data);
    this.notifyChatListeners('message_received', data);
  }

  handleLiveReaction(data) {
    this.reactions.push(data);
    this.notifyReactionListeners('reaction_received', data);
    
    // Remover reação após animação
    setTimeout(() => {
      const index = this.reactions.findIndex(r => r.id === data.id);
      if (index > -1) {
        this.reactions.splice(index, 1);
      }
    }, 3000);
  }

  // Handlers WebRTC
  async handleLiveOffer(data) {
    const pc = this.peerConnections.get(data.from);
    if (pc) {
      await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      
      SocketService.socket.emit('live_answer', {
        liveId: data.liveId,
        answer: answer,
        target: data.from
      });
    }
  }

  async handleLiveAnswer(data) {
    const pc = this.peerConnections.get(data.from);
    if (pc) {
      await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
    }
  }

  async handleLiveIceCandidate(data) {
    const pc = this.peerConnections.get(data.from);
    if (pc) {
      await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
    }
  }

  // ==================== NOTIFICAÇÕES ====================

  async sendLiveNotifications() {
    if (!this.liveData) return;

    const { type, targetAudience, title } = this.liveData;

    // Enviar notificações baseado no tipo de live
    switch (type) {
      case 'personal':
        // Notificar contatos específicos
        if (targetAudience && targetAudience.length > 0) {
          await NotificationService.sendLiveInvitations(targetAudience, title);
        }
        break;
      
      case 'group':
        // Notificar membros do grupo
        if (targetAudience) {
          await NotificationService.sendGroupLiveNotification(targetAudience, title);
        }
        break;
      
      case 'public':
        // Notificar todos os contatos
        await NotificationService.sendPublicLiveNotification(title);
        break;
    }
  }

  // ==================== LISTENERS ====================

  addLiveListener(listener) {
    this.liveListeners.push(listener);
  }

  removeLiveListener(listener) {
    const index = this.liveListeners.indexOf(listener);
    if (index > -1) {
      this.liveListeners.splice(index, 1);
    }
  }

  addChatListener(listener) {
    this.chatListeners.push(listener);
  }

  removeChatListener(listener) {
    const index = this.chatListeners.indexOf(listener);
    if (index > -1) {
      this.chatListeners.splice(index, 1);
    }
  }

  addReactionListener(listener) {
    this.reactionListeners.push(listener);
  }

  removeReactionListener(listener) {
    const index = this.reactionListeners.indexOf(listener);
    if (index > -1) {
      this.reactionListeners.splice(index, 1);
    }
  }

  addViewerListener(listener) {
    this.viewerListeners.push(listener);
  }

  removeViewerListener(listener) {
    const index = this.viewerListeners.indexOf(listener);
    if (index > -1) {
      this.viewerListeners.splice(index, 1);
    }
  }

  // Métodos para notificar listeners
  notifyLiveListeners(event, data) {
    this.liveListeners.forEach(listener => {
      try {
        listener(event, data);
      } catch (error) {
        console.error('Erro no listener de live:', error);
      }
    });
  }

  notifyChatListeners(event, data) {
    this.chatListeners.forEach(listener => {
      try {
        listener(event, data);
      } catch (error) {
        console.error('Erro no listener de chat:', error);
      }
    });
  }

  notifyReactionListeners(event, data) {
    this.reactionListeners.forEach(listener => {
      try {
        listener(event, data);
      } catch (error) {
        console.error('Erro no listener de reação:', error);
      }
    });
  }

  notifyViewerListeners(event, data) {
    this.viewerListeners.forEach(listener => {
      try {
        listener(event, data);
      } catch (error) {
        console.error('Erro no listener de viewer:', error);
      }
    });
  }

  // ==================== GETTERS ====================

  getCurrentLiveData() {
    return this.liveData;
  }

  getViewerCount() {
    return this.viewers.size;
  }

  getViewers() {
    return Array.from(this.viewers.values());
  }

  getChatMessages() {
    return this.chatMessages;
  }

  getReactions() {
    return this.reactions;
  }

  isCurrentlyStreaming() {
    return this.isStreaming;
  }

  isCurrentlyWatching() {
    return this.isWatching;
  }

  // ==================== CLEANUP ====================

  cleanup() {
    // Parar live se estiver ativa
    if (this.isStreaming) {
      this.stopLive();
    }

    // Sair da live se estiver assistindo
    if (this.isWatching) {
      this.leaveLive();
    }

    // Limpar listeners
    this.liveListeners = [];
    this.chatListeners = [];
    this.reactionListeners = [];
    this.viewerListeners = [];
  }
}

export default new LiveService();
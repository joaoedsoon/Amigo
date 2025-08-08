import {
  RTCPeerConnection,
  RTCIceCandidate,
  RTCSessionDescription,
  RTCView,
  MediaStream,
  MediaStreamTrack,
  mediaDevices,
  registerGlobals,
} from 'react-native-webrtc';
import io from 'socket.io-client';

// Registrar globais do WebRTC
registerGlobals();

class WebRTCService {
  constructor() {
    this.localStream = null;
    this.remoteStream = null;
    this.peerConnection = null;
    this.socket = null;
    this.isInitiator = false;
    this.roomId = null;
    this.onLocalStream = null;
    this.onRemoteStream = null;
    this.onCallEnded = null;
    this.onError = null;
    
    // Configuração dos servidores STUN/TURN
    this.pcConfig = {
      iceServers: [
        {
          urls: 'stun:stun.l.google.com:19302',
        },
        {
          urls: 'stun:stun1.l.google.com:19302',
        },
      ],
    };
  }

  // Configuração do servidor de sinalização
  const SIGNALING_SERVER_URL = 'http://localhost:3001';

  // Inicializar conexão com servidor de sinalização
  async initializeSocket(serverUrl = SIGNALING_SERVER_URL) {
    try {
      this.socket = io(serverUrl);
      
      this.socket.on('connect', () => {
        console.log('Conectado ao servidor de sinalização');
      });

      this.socket.on('offer', async (data) => {
        await this.handleOffer(data);
      });

      this.socket.on('answer', async (data) => {
        await this.handleAnswer(data);
      });

      this.socket.on('ice-candidate', async (data) => {
        await this.handleIceCandidate(data);
      });

      this.socket.on('call-ended', () => {
        this.endCall();
      });

      this.socket.on('incoming-call', this.handleIncomingCall.bind(this));
      this.socket.on('call-accepted', this.handleCallAccepted.bind(this));
      this.socket.on('call-rejected', this.handleCallRejected.bind(this));
      this.socket.on('user-joined', this.handleUserJoined.bind(this));
      this.socket.on('user-left', this.handleUserLeft.bind(this));
      this.socket.on('user-audio-toggle', this.handleUserAudioToggle.bind(this));
      this.socket.on('user-video-toggle', this.handleUserVideoToggle.bind(this));

      this.socket.on('disconnect', () => {
        console.log('Desconectado do servidor de sinalização');
      });

    } catch (error) {
      console.error('Erro ao conectar com servidor:', error);
      if (this.onError) this.onError(error);
    }
  }

  // Solicitar permissões e obter stream local
  async getLocalStream(videoEnabled = true, audioEnabled = true) {
    try {
      const constraints = {
        audio: audioEnabled,
        video: videoEnabled ? {
          mandatory: {
            minWidth: 640,
            minHeight: 480,
            minFrameRate: 30,
          },
          facingMode: 'user',
        } : false,
      };

      const stream = await mediaDevices.getUserMedia(constraints);
      this.localStream = stream;
      
      if (this.onLocalStream) {
        this.onLocalStream(stream);
      }
      
      return stream;
    } catch (error) {
      console.error('Erro ao obter stream local:', error);
      if (this.onError) this.onError(error);
      throw error;
    }
  }

  // Criar conexão peer-to-peer
  async createPeerConnection() {
    try {
      this.peerConnection = new RTCPeerConnection(this.pcConfig);

      // Adicionar stream local
      if (this.localStream) {
        this.localStream.getTracks().forEach(track => {
          this.peerConnection.addTrack(track, this.localStream);
        });
      }

      // Lidar com stream remoto
      this.peerConnection.onaddstream = (event) => {
        this.remoteStream = event.stream;
        if (this.onRemoteStream) {
          this.onRemoteStream(event.stream);
        }
      };

      // Lidar com candidatos ICE
      this.peerConnection.onicecandidate = (event) => {
        if (event.candidate && this.socket) {
          this.socket.emit('ice-candidate', {
            roomId: this.roomId,
            candidate: event.candidate,
          });
        }
      };

      // Monitorar estado da conexão
      this.peerConnection.onconnectionstatechange = () => {
        console.log('Estado da conexão:', this.peerConnection.connectionState);
        
        if (this.peerConnection.connectionState === 'disconnected' ||
            this.peerConnection.connectionState === 'failed' ||
            this.peerConnection.connectionState === 'closed') {
          this.endCall();
        }
      };

    } catch (error) {
      console.error('Erro ao criar peer connection:', error);
      if (this.onError) this.onError(error);
    }
  }

  // Registrar usuário no servidor
  registerUser(userId, userName) {
    if (this.socket) {
      this.socket.emit('register', {
        userId,
        name: userName
      });
    }
  }

  // Entrar em uma sala
  joinRoom(roomId, userId, userName, isGroup = false) {
    if (this.socket) {
      this.socket.emit('join-room', {
        roomId,
        userId,
        userName,
        isGroup
      });
    }
  }

  // Sair da sala
  leaveRoom(roomId, userId, userName) {
    if (this.socket) {
      this.socket.emit('leave-room', {
        roomId,
        userId,
        userName
      });
    }
  }

  // Iniciar chamada
  async startCall(roomId, userId, userName, callType = 'video', targetUserId = null) {
    try {
      this.currentRoomId = roomId;
      
      // Registrar usuário e entrar na sala
      this.registerUser(userId, userName);
      this.joinRoom(roomId, userId, userName, targetUserId === null);
      
      // Obter stream local
      await this.getLocalStream(callType === 'video');
      
      // Criar conexão peer-to-peer
      await this.createPeerConnection();
      
      // Notificar servidor sobre início da chamada
      this.socket.emit('start-call', {
        roomId,
        callType,
        targetUserId,
        callerName: userName
      });
      
      // Criar e enviar oferta
      const offer = await this.peerConnection.createOffer();
      await this.peerConnection.setLocalDescription(offer);
      
      this.socket.emit('offer', {
        roomId: roomId,
        offer: offer,
        targetSocketId: targetUserId
      });
      
      return true;
    } catch (error) {
      console.error('Erro ao iniciar chamada:', error);
      this.callbacks.onError?.(error);
      return false;
    }
  }

  // Aceitar chamada
  async acceptCall(roomId, userId, userName, callerSocketId) {
    try {
      this.currentRoomId = roomId;
      
      // Registrar usuário e entrar na sala
      this.registerUser(userId, userName);
      this.joinRoom(roomId, userId, userName, false);
      
      // Obter stream local
      await this.getLocalStream(true);
      
      // Criar conexão peer-to-peer
      await this.createPeerConnection();
      
      // Notificar que a chamada foi aceita
      this.socket.emit('accept-call', {
        roomId,
        callerSocketId
      });
      
      return true;
    } catch (error) {
      console.error('Erro ao aceitar chamada:', error);
      this.callbacks.onError?.(error);
      return false;
    }
  }

  // Rejeitar chamada
  rejectCall(roomId, callerSocketId, reason = 'rejected') {
    if (this.socket) {
      this.socket.emit('reject-call', {
        roomId,
        callerSocketId,
        reason
      });
    }
  }

  // Manipuladores de eventos do socket
  async handleOffer(data) {
    try {
      const { offer, fromSocketId } = data;
      if (!this.peerConnection) {
        await this.createPeerConnection();
      }

      await this.peerConnection.setRemoteDescription(
        new RTCSessionDescription(offer)
      );

      // Criar resposta
      const answer = await this.peerConnection.createAnswer();
      await this.peerConnection.setLocalDescription(answer);

      // Enviar resposta
      this.socket.emit('answer', {
        roomId: this.roomId,
        answer: answer,
        targetSocketId: fromSocketId
      });

    } catch (error) {
      console.error('Erro ao processar oferta:', error);
      if (this.onError) this.onError(error);
    }
  }

  async handleAnswer(data) {
    try {
      const { answer } = data;
      await this.peerConnection.setRemoteDescription(
        new RTCSessionDescription(answer)
      );
    } catch (error) {
      console.error('Erro ao processar resposta:', error);
      if (this.onError) this.onError(error);
    }
  }

  async handleIceCandidate(data) {
    try {
      const { candidate } = data;
      if (candidate) {
        await this.peerConnection.addIceCandidate(
          new RTCIceCandidate(candidate)
        );
      }
    } catch (error) {
      console.error('Erro ao adicionar candidato ICE:', error);
    }
  }

  handleCallEnded() {
    this.endCall();
    if (this.onCallEnded) this.onCallEnded();
  }

  handleIncomingCall(data) {
    const { roomId, callType, callerSocketId, callerName } = data;
    if (this.onIncomingCall) {
      this.onIncomingCall({
        roomId,
        callType,
        callerSocketId,
        callerName
      });
    }
  }

  handleCallAccepted(data) {
    const { roomId, accepterSocketId } = data;
    if (this.onCallAccepted) {
      this.onCallAccepted({
        roomId,
        accepterSocketId
      });
    }
  }

  handleCallRejected(data) {
    const { roomId, reason } = data;
    if (this.onCallRejected) {
      this.onCallRejected({
        roomId,
        reason
      });
    }
  }

  handleUserJoined(data) {
    const { userId, userName, socketId } = data;
    if (this.onUserJoined) {
      this.onUserJoined({
        userId,
        userName,
        socketId
      });
    }
  }

  handleUserLeft(data) {
    const { userId, userName, socketId } = data;
    if (this.onUserLeft) {
      this.onUserLeft({
        userId,
        userName,
        socketId
      });
    }
  }

  handleUserAudioToggle(data) {
    const { socketId, isEnabled } = data;
    if (this.onUserAudioToggle) {
      this.onUserAudioToggle({
        socketId,
        isEnabled
      });
    }
  }

  handleUserVideoToggle(data) {
    const { socketId, isEnabled } = data;
    if (this.onUserVideoToggle) {
      this.onUserVideoToggle({
        socketId,
        isEnabled
      });
    }
  }

  // Alternar microfone
  toggleMicrophone() {
    if (this.localStream) {
      const audioTrack = this.localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        
        // Notificar outros participantes
        if (this.socket && this.currentRoomId) {
          this.socket.emit('toggle-audio', {
            roomId: this.currentRoomId,
            isEnabled: audioTrack.enabled
          });
        }
        
        return audioTrack.enabled;
      }
    }
    return false;
  }

  // Alternar câmera
  toggleCamera() {
    if (this.localStream) {
      const videoTrack = this.localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        
        // Notificar outros participantes
        if (this.socket && this.currentRoomId) {
          this.socket.emit('toggle-video', {
            roomId: this.currentRoomId,
            isEnabled: videoTrack.enabled
          });
        }
        
        return videoTrack.enabled;
      }
    }
    return false;
  }

  // Trocar câmera (frontal/traseira)
  async switchCamera() {
    try {
      if (this.localStream) {
        const videoTrack = this.localStream.getVideoTracks()[0];
        if (videoTrack && videoTrack._switchCamera) {
          await videoTrack._switchCamera();
        }
      }
    } catch (error) {
      console.error('Erro ao trocar câmera:', error);
      throw error;
    }
  }

  // Encerrar chamada
  endCall() {
    try {
      // Notificar servidor antes de limpar recursos
      if (this.socket && this.currentRoomId) {
        this.socket.emit('end-call', { roomId: this.currentRoomId });
      }
      
      // Parar streams locais
      if (this.localStream) {
        this.localStream.getTracks().forEach(track => track.stop());
        this.localStream = null;
      }
      
      // Fechar conexão peer-to-peer
      if (this.peerConnection) {
        this.peerConnection.close();
        this.peerConnection = null;
      }
      
      // Limpar estado
      this.currentRoomId = null;
      this.remoteStream = null;
      
      // Notificar callback
      this.callbacks.onCallEnded?.();
    } catch (error) {
      console.error('Erro ao encerrar chamada:', error);
    }
  }

  // Desconectar do servidor
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Definir callbacks
  setCallbacks(callbacks) {
    this.onLocalStream = callbacks.onLocalStream;
    this.onRemoteStream = callbacks.onRemoteStream;
    this.onCallEnded = callbacks.onCallEnded;
    this.onError = callbacks.onError;
  }
}

export default new WebRTCService();
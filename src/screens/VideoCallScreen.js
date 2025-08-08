import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Dimensions,
  Alert,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { RTCView } from 'react-native-webrtc';
import WebRTCService from '../services/WebRTCService';

const { width, height } = Dimensions.get('window');

export default function VideoCallScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { contactName, contactId, isGroup = false, isIncoming = false } = route.params || {};
  
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [callStatus, setCallStatus] = useState('Conectando...');
  const [isConnected, setIsConnected] = useState(false);
  
  const roomId = useRef(`room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const callStartTime = useRef(null);

  useEffect(() => {
    initializeCall();
    
    return () => {
      WebRTCService.endCall();
      WebRTCService.disconnect();
    };
  }, []);

  useEffect(() => {
    let timer;
    if (isConnected) {
      timer = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isConnected]);

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.CAMERA,
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        ]);
        
        return (
          granted['android.permission.CAMERA'] === PermissionsAndroid.RESULTS.GRANTED &&
          granted['android.permission.RECORD_AUDIO'] === PermissionsAndroid.RESULTS.GRANTED
        );
      } catch (err) {
        console.error('Erro ao solicitar permissões:', err);
        return false;
      }
    }
    return true; // iOS/Web - permissões solicitadas automaticamente
  };

  const initializeCall = async () => {
    try {
      // Solicitar permissões
      const hasPermissions = await requestPermissions();
      if (!hasPermissions) {
        Alert.alert(
          'Permissões Necessárias',
          'É necessário permitir acesso à câmera e microfone para fazer videochamadas.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
        return;
      }

      // Configurar callbacks do WebRTC
      WebRTCService.setCallbacks({
        onLocalStream: (stream) => {
          setLocalStream(stream);
          setCallStatus('Chamando...');
        },
        onRemoteStream: (stream) => {
          setRemoteStream(stream);
          setCallStatus('Conectado');
          setIsConnected(true);
          callStartTime.current = Date.now();
        },
        onCallEnded: () => {
          navigation.goBack();
        },
        onError: (error) => {
          console.error('Erro WebRTC:', error);
          Alert.alert(
            'Erro na Chamada',
            'Ocorreu um erro durante a videochamada. Tente novamente.',
            [{ text: 'OK', onPress: () => navigation.goBack() }]
          );
        },
      });

      // Inicializar conexão com servidor
      await WebRTCService.initializeSocket();

      // Iniciar ou aceitar chamada
      if (isIncoming) {
        await WebRTCService.acceptCall(roomId.current);
      } else {
        await WebRTCService.startCall(roomId.current, contactId);
      }

    } catch (error) {
      console.error('Erro ao inicializar chamada:', error);
      Alert.alert(
        'Erro',
        'Não foi possível iniciar a videochamada. Verifique sua conexão.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    Alert.alert(
      'Encerrar Chamada',
      'Deseja encerrar a videochamada?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Encerrar',
          style: 'destructive',
          onPress: () => {
            WebRTCService.endCall();
            navigation.goBack();
          },
        },
      ]
    );
  };

  const toggleMute = () => {
    const newMuteState = WebRTCService.toggleMicrophone();
    setIsMuted(!newMuteState);
  };

  const toggleVideo = () => {
    const newVideoState = WebRTCService.toggleCamera();
    setIsVideoOff(!newVideoState);
  };

  const toggleSpeaker = () => {
    setIsSpeakerOn(!isSpeakerOn);
    // Nota: Implementação específica do alto-falante pode variar por plataforma
  };

  const switchCamera = async () => {
    try {
      await WebRTCService.switchCamera();
    } catch (error) {
      console.error('Erro ao trocar câmera:', error);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      {/* Área do vídeo remoto */}
      <View style={styles.remoteVideoContainer}>
        {remoteStream ? (
          <RTCView
            streamURL={remoteStream.toURL()}
            style={styles.remoteVideo}
            objectFit="cover"
          />
        ) : (
          <View style={styles.videoPlaceholder}>
            <Ionicons 
              name="person-circle" 
              size={120} 
              color="#fff" 
            />
            <Text style={styles.contactName}>
              {contactName || 'Contato'}
            </Text>
            <Text style={styles.callStatus}>
              {callStatus} {isConnected && `• ${formatDuration(callDuration)}`}
            </Text>
          </View>
        )}
        
        {/* Overlay com informações da chamada */}
        {remoteStream && (
          <View style={styles.callInfoOverlay}>
            <Text style={styles.contactNameOverlay}>
              {contactName || 'Contato'}
            </Text>
            <Text style={styles.callStatusOverlay}>
              {callStatus} {isConnected && `• ${formatDuration(callDuration)}`}
            </Text>
          </View>
        )}
      </View>

      {/* Área do vídeo local (pequeno) */}
      <View style={styles.localVideoContainer}>
        <View style={styles.localVideo}>
          {localStream && !isVideoOff ? (
            <RTCView
              streamURL={localStream.toURL()}
              style={styles.localVideoView}
              objectFit="cover"
              mirror={true}
            />
          ) : (
            <View style={styles.videoOffContainer}>
              <Ionicons 
                name={isVideoOff ? "videocam-off" : "person"} 
                size={30} 
                color="#fff" 
              />
            </View>
          )}
        </View>
        
        {/* Botão para trocar câmera */}
        <TouchableOpacity 
          style={styles.switchCameraButton}
          onPress={switchCamera}
        >
          <Ionicons name="camera-reverse" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Controles da chamada */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity 
          style={[styles.controlButton, isMuted && styles.activeControl]}
          onPress={toggleMute}
        >
          <Ionicons 
            name={isMuted ? "mic-off" : "mic"} 
            size={24} 
            color="#fff" 
          />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.controlButton, isVideoOff && styles.activeControl]}
          onPress={toggleVideo}
        >
          <Ionicons 
            name={isVideoOff ? "videocam-off" : "videocam"} 
            size={24} 
            color="#fff" 
          />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.controlButton, isSpeakerOn && styles.activeControl]}
          onPress={toggleSpeaker}
        >
          <Ionicons 
            name={isSpeakerOn ? "volume-high" : "volume-medium"} 
            size={24} 
            color="#fff" 
          />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.endCallButton}
          onPress={handleEndCall}
        >
          <Ionicons name="call" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  remoteVideoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  videoPlaceholder: {
    alignItems: 'center',
  },
  contactName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 20,
  },
  callStatus: {
    fontSize: 16,
    color: '#ccc',
    marginTop: 10,
  },
  localVideoContainer: {
    position: 'absolute',
    top: 60,
    right: 20,
    width: 120,
    height: 160,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  localVideo: {
    flex: 1,
    backgroundColor: '#333',
    position: 'relative',
  },
  localVideoView: {
    width: '100%',
    height: '100%',
  },
  localVideoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#25D366',
  },
  remoteVideo: {
    width: '100%',
    height: '100%',
  },
  callInfoOverlay: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingVertical: 10,
  },
  contactNameOverlay: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  callStatusOverlay: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    marginTop: 4,
  },
  switchCameraButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoOffContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#666',
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  controlButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 15,
  },
  activeControl: {
    backgroundColor: '#25D366',
  },
  endCallButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#ff4444',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 15,
  },
});
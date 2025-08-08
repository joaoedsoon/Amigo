import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
  StatusBar,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { RTCView } from 'react-native-webrtc';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';
import LiveService from '../services/LiveService';

const { width, height } = Dimensions.get('window');

export default function LiveStreamScreen({ route, navigation }) {
  const { liveConfig } = route.params;
  
  // Estados principais
  const [isLive, setIsLive] = useState(false);
  const [localStream, setLocalStream] = useState(null);
  const [viewerCount, setViewerCount] = useState(0);
  const [viewers, setViewers] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [reactions, setReactions] = useState([]);
  
  // Estados de controle
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [liveData, setLiveData] = useState(null);
  
  // Refs
  const chatFlatListRef = useRef(null);
  const reactionAnimations = useRef(new Map()).current;

  useEffect(() => {
    setupLiveListeners();
    return () => {
      cleanup();
    };
  }, []);

  const setupLiveListeners = () => {
    // Listener para eventos de live
    LiveService.addLiveListener((event, data) => {
      switch (event) {
        case 'live_started':
          setIsLive(true);
          setLocalStream(data.localStream);
          setLiveData(data.liveData);
          break;
        case 'live_ended':
          handleLiveEnded();
          break;
      }
    });

    // Listener para viewers
    LiveService.addViewerListener((event, data) => {
      switch (event) {
        case 'viewer_joined':
          setViewers(LiveService.getViewers());
          setViewerCount(LiveService.getViewerCount());
          break;
        case 'viewer_left':
          setViewers(LiveService.getViewers());
          setViewerCount(LiveService.getViewerCount());
          break;
      }
    });

    // Listener para chat
    LiveService.addChatListener((event, data) => {
      if (event === 'message_received') {
        setChatMessages(LiveService.getChatMessages());
        // Auto scroll para última mensagem
        setTimeout(() => {
          chatFlatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    });

    // Listener para reações
    LiveService.addReactionListener((event, data) => {
      if (event === 'reaction_received') {
        setReactions(LiveService.getReactions());
        animateReaction(data);
      }
    });
  };

  const startLive = async () => {
    try {
      const result = await LiveService.startLive(liveConfig);
      
      if (result.success) {
        setIsLive(true);
        setLocalStream(result.localStream);
      } else {
        Alert.alert('Erro', 'Não foi possível iniciar a transmissão: ' + result.error);
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao iniciar live: ' + error.message);
    }
  };

  const stopLive = async () => {
    Alert.alert(
      'Encerrar Live',
      'Tem certeza que deseja encerrar a transmissão?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Encerrar',
          style: 'destructive',
          onPress: async () => {
            await LiveService.stopLive();
          }
        }
      ]
    );
  };

  const handleLiveEnded = () => {
    setIsLive(false);
    setLocalStream(null);
    navigation.goBack();
  };

  const toggleCamera = async () => {
    const newState = await LiveService.toggleCamera();
    setIsCameraOn(newState);
  };

  const toggleMicrophone = async () => {
    const newState = await LiveService.toggleMicrophone();
    setIsMicOn(newState);
  };

  const switchCamera = async () => {
    await LiveService.switchCamera();
  };

  const sendChatMessage = () => {
    if (chatMessage.trim()) {
      LiveService.sendLiveChatMessage(chatMessage.trim());
      setChatMessage('');
    }
  };

  const sendReaction = (reactionType) => {
    LiveService.sendLiveReaction(reactionType);
  };

  const animateReaction = (reaction) => {
    const animationId = reaction.id;
    const animation = new Animated.Value(0);
    reactionAnimations.set(animationId, animation);

    Animated.sequence([
      Animated.timing(animation, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(2000),
      Animated.timing(animation, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      })
    ]).start(() => {
      reactionAnimations.delete(animationId);
    });
  };

  const cleanup = () => {
    LiveService.removeLiveListener(setupLiveListeners);
    LiveService.cleanup();
  };

  const renderChatMessage = ({ item }) => (
    <View style={styles.chatMessage}>
      <Text style={styles.chatSender}>{item.sender.name}:</Text>
      <Text style={styles.chatText}>{item.message}</Text>
    </View>
  );

  const renderReaction = (reaction) => {
    const animation = reactionAnimations.get(reaction.id);
    if (!animation) return null;

    const reactionEmojis = {
      like: '👍',
      love: '❤️',
      laugh: '😂',
      wow: '😮',
      sad: '😢',
      angry: '😡'
    };

    return (
      <Animated.View
        key={reaction.id}
        style={[
          styles.reactionAnimation,
          {
            opacity: animation,
            transform: [
              {
                translateY: animation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [50, -100]
                })
              },
              {
                scale: animation.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.5, 1.2, 1]
                })
              }
            ]
          }
        ]}
      >
        <Text style={styles.reactionEmoji}>
          {reactionEmojis[reaction.type] || '👍'}
        </Text>
      </Animated.View>
    );
  };

  if (!isLive) {
    return (
      <View style={styles.setupContainer}>
        <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
        
        <View style={styles.setupHeader}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.setupTitle}>Configurar Live</Text>
        </View>

        <View style={styles.setupContent}>
          <View style={styles.livePreview}>
            <Ionicons name="videocam" size={80} color={Colors.primary} />
            <Text style={styles.previewTitle}>Pronto para transmitir?</Text>
            <Text style={styles.previewDescription}>
              {liveConfig.title || 'Transmissão ao vivo'}
            </Text>
            {liveConfig.description && (
              <Text style={styles.previewSubtitle}>
                {liveConfig.description}
              </Text>
            )}
          </View>

          <View style={styles.liveInfo}>
            <View style={styles.infoItem}>
              <Ionicons name="people" size={20} color={Colors.primary} />
              <Text style={styles.infoText}>
                {liveConfig.type === 'public' ? 'Público' : 
                 liveConfig.type === 'group' ? 'Grupo' : 'Contatos'}
              </Text>
            </View>
            
            <View style={styles.infoItem}>
              <Ionicons name="time" size={20} color={Colors.primary} />
              <Text style={styles.infoText}>
                Transmissão em tempo real
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.startLiveButton}
            onPress={startLive}
          >
            <Ionicons name="radio" size={24} color="#fff" />
            <Text style={styles.startLiveText}>Iniciar Transmissão</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {/* Stream de vídeo */}
      <View style={styles.videoContainer}>
        {localStream && (
          <RTCView
            streamURL={localStream.toURL()}
            style={styles.localVideo}
            objectFit="cover"
            mirror={true}
          />
        )}
        
        {/* Overlay com informações */}
        <View style={styles.videoOverlay}>
          {/* Header da live */}
          <View style={styles.liveHeader}>
            <View style={styles.liveIndicator}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>AO VIVO</Text>
            </View>
            
            <View style={styles.viewerInfo}>
              <Ionicons name="eye" size={16} color="#fff" />
              <Text style={styles.viewerCount}>{viewerCount}</Text>
            </View>
            
            <TouchableOpacity
              style={styles.closeButton}
              onPress={stopLive}
            >
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Reações animadas */}
          <View style={styles.reactionsContainer}>
            {reactions.map(renderReaction)}
          </View>
        </View>
      </View>

      {/* Chat lateral (se ativo) */}
      {showChat && (
        <View style={styles.chatContainer}>
          <View style={styles.chatHeader}>
            <Text style={styles.chatTitle}>Chat ao vivo</Text>
            <TouchableOpacity onPress={() => setShowChat(false)}>
              <Ionicons name="close" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          
          <FlatList
            ref={chatFlatListRef}
            data={chatMessages}
            renderItem={renderChatMessage}
            keyExtractor={(item) => item.id}
            style={styles.chatMessages}
            showsVerticalScrollIndicator={false}
          />
          
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.chatInputContainer}
          >
            <TextInput
              style={styles.chatInput}
              placeholder="Digite uma mensagem..."
              placeholderTextColor="rgba(255,255,255,0.7)"
              value={chatMessage}
              onChangeText={setChatMessage}
              onSubmitEditing={sendChatMessage}
              returnKeyType="send"
            />
            <TouchableOpacity
              style={styles.sendButton}
              onPress={sendChatMessage}
            >
              <Ionicons name="send" size={20} color={Colors.primary} />
            </TouchableOpacity>
          </KeyboardAvoidingView>
        </View>
      )}

      {/* Controles inferiores */}
      <View style={styles.controlsContainer}>
        {/* Reações rápidas */}
        <View style={styles.reactionsRow}>
          <TouchableOpacity
            style={styles.reactionButton}
            onPress={() => sendReaction('like')}
          >
            <Text style={styles.reactionEmoji}>👍</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.reactionButton}
            onPress={() => sendReaction('love')}
          >
            <Text style={styles.reactionEmoji}>❤️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.reactionButton}
            onPress={() => sendReaction('laugh')}
          >
            <Text style={styles.reactionEmoji}>😂</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.reactionButton}
            onPress={() => sendReaction('wow')}
          >
            <Text style={styles.reactionEmoji}>😮</Text>
          </TouchableOpacity>
        </View>

        {/* Controles principais */}
        <View style={styles.mainControls}>
          <TouchableOpacity
            style={[styles.controlButton, !isCameraOn && styles.controlButtonOff]}
            onPress={toggleCamera}
          >
            <Ionicons 
              name={isCameraOn ? "videocam" : "videocam-off"} 
              size={24} 
              color="#fff" 
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlButton, !isMicOn && styles.controlButtonOff]}
            onPress={toggleMicrophone}
          >
            <Ionicons 
              name={isMicOn ? "mic" : "mic-off"} 
              size={24} 
              color="#fff" 
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={switchCamera}
          >
            <Ionicons name="camera-reverse" size={24} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlButton, showChat && styles.controlButtonActive]}
            onPress={() => setShowChat(!showChat)}
          >
            <Ionicons name="chatbubble" size={24} color="#fff" />
            {chatMessages.length > 0 && (
              <View style={styles.chatBadge}>
                <Text style={styles.chatBadgeText}>
                  {chatMessages.length > 99 ? '99+' : chatMessages.length}
                </Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlButton, styles.endButton]}
            onPress={stopLive}
          >
            <Ionicons name="stop" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Setup Screen
  setupContainer: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  setupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: StatusBar.currentHeight + 10,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    marginRight: 15,
  },
  setupTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  setupContent: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  livePreview: {
    alignItems: 'center',
    marginBottom: 40,
  },
  previewTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 20,
    marginBottom: 10,
  },
  previewDescription: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginBottom: 10,
  },
  previewSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },
  liveInfo: {
    marginBottom: 40,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 15,
    borderRadius: 10,
  },
  infoText: {
    fontSize: 16,
    color: '#fff',
    marginLeft: 10,
  },
  startLiveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 15,
    borderRadius: 25,
  },
  startLiveText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.primary,
    marginLeft: 10,
  },

  // Live Screen
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  videoContainer: {
    flex: 1,
    position: 'relative',
  },
  localVideo: {
    flex: 1,
    backgroundColor: '#000',
  },
  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  liveHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: StatusBar.currentHeight + 10,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,0,0,0.8)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
    marginRight: 5,
  },
  liveText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  viewerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  viewerCount: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  closeButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 8,
    borderRadius: 20,
  },

  // Reações
  reactionsContainer: {
    position: 'absolute',
    right: 20,
    top: '50%',
    width: 50,
  },
  reactionAnimation: {
    position: 'absolute',
    right: 0,
  },
  reactionEmoji: {
    fontSize: 30,
  },

  // Chat
  chatContainer: {
    position: 'absolute',
    left: 0,
    top: 100,
    bottom: 120,
    width: width * 0.7,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderTopRightRadius: 15,
    borderBottomRightRadius: 15,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.2)',
  },
  chatTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  chatMessages: {
    flex: 1,
    paddingHorizontal: 15,
  },
  chatMessage: {
    marginVertical: 5,
  },
  chatSender: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: 'bold',
  },
  chatText: {
    color: '#fff',
    fontSize: 14,
    marginTop: 2,
  },
  chatInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  chatInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    color: '#fff',
    marginRight: 10,
  },
  sendButton: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 20,
  },
  chatBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: Colors.danger,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },

  // Controles
  controlsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.8)',
    paddingBottom: 20,
  },
  reactionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  reactionButton: {
    marginHorizontal: 10,
    padding: 5,
  },
  mainControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  controlButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 15,
    borderRadius: 25,
    position: 'relative',
  },
  controlButtonOff: {
    backgroundColor: 'rgba(255,0,0,0.7)',
  },
  controlButtonActive: {
    backgroundColor: Colors.primary,
  },
  endButton: {
    backgroundColor: Colors.danger,
  },
});
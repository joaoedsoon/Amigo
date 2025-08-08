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

export default function LiveViewerScreen({ route, navigation }) {
  const { liveId, liveData } = route.params;
  
  // Estados principais
  const [isConnected, setIsConnected] = useState(false);
  const [remoteStream, setRemoteStream] = useState(null);
  const [viewerCount, setViewerCount] = useState(0);
  const [viewers, setViewers] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [reactions, setReactions] = useState([]);
  
  // Estados de controle
  const [showChat, setShowChat] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [liveInfo, setLiveInfo] = useState(liveData);
  
  // Refs
  const chatFlatListRef = useRef(null);
  const reactionAnimations = useRef(new Map()).current;

  useEffect(() => {
    joinLive();
    setupLiveListeners();
    
    return () => {
      cleanup();
    };
  }, []);

  const joinLive = async () => {
    try {
      setIsLoading(true);
      const result = await LiveService.watchLive(liveId);
      
      if (result.success) {
        setIsConnected(true);
        setRemoteStream(result.remoteStream);
        setLiveInfo(result.liveData);
      } else {
        Alert.alert('Erro', 'Não foi possível conectar à transmissão: ' + result.error);
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao conectar: ' + error.message);
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

  const setupLiveListeners = () => {
    // Listener para eventos de live
    LiveService.addLiveListener((event, data) => {
      switch (event) {
        case 'live_ended':
          handleLiveEnded();
          break;
        case 'live_updated':
          setLiveInfo(data);
          break;
      }
    });

    // Listener para viewers
    LiveService.addViewerListener((event, data) => {
      switch (event) {
        case 'viewer_joined':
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

  const leaveLive = async () => {
    await LiveService.leaveLive();
    navigation.goBack();
  };

  const handleLiveEnded = () => {
    Alert.alert(
      'Transmissão Encerrada',
      'A transmissão ao vivo foi encerrada pelo criador.',
      [
        {
          text: 'OK',
          onPress: () => navigation.goBack()
        }
      ]
    );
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

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />
        <View style={styles.loadingContent}>
          <Ionicons name="radio" size={60} color={Colors.primary} />
          <Text style={styles.loadingText}>Conectando à transmissão...</Text>
          <Text style={styles.loadingSubtext}>
            {liveInfo?.title || 'Carregando...'}
          </Text>
        </View>
        
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelButtonText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {/* Stream de vídeo */}
      <View style={styles.videoContainer}>
        {remoteStream ? (
          <RTCView
            streamURL={remoteStream.toURL()}
            style={styles.remoteVideo}
            objectFit="cover"
          />
        ) : (
          <View style={styles.noVideoContainer}>
            <Ionicons name="videocam-off" size={80} color="rgba(255,255,255,0.5)" />
            <Text style={styles.noVideoText}>Aguardando vídeo...</Text>
          </View>
        )}
        
        {/* Overlay com informações */}
        <View style={styles.videoOverlay}>
          {/* Header da live */}
          <View style={styles.liveHeader}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={leaveLive}
            >
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            
            <View style={styles.liveInfo}>
              <View style={styles.liveIndicator}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>AO VIVO</Text>
              </View>
              
              <Text style={styles.liveTitle} numberOfLines={1}>
                {liveInfo?.title || 'Transmissão ao vivo'}
              </Text>
              
              <View style={styles.viewerInfo}>
                <Ionicons name="eye" size={16} color="#fff" />
                <Text style={styles.viewerCount}>{viewerCount}</Text>
              </View>
            </View>
          </View>

          {/* Informações do criador */}
          <View style={styles.creatorInfo}>
            <View style={styles.creatorAvatar}>
              <Text style={styles.creatorInitial}>
                {liveInfo?.creator?.name?.charAt(0)?.toUpperCase() || 'U'}
              </Text>
            </View>
            <View style={styles.creatorDetails}>
              <Text style={styles.creatorName}>
                {liveInfo?.creator?.name || 'Usuário'}
              </Text>
              {liveInfo?.description && (
                <Text style={styles.creatorDescription} numberOfLines={2}>
                  {liveInfo.description}
                </Text>
              )}
            </View>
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
          <TouchableOpacity
            style={styles.reactionButton}
            onPress={() => sendReaction('sad')}
          >
            <Text style={styles.reactionEmoji}>😢</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.reactionButton}
            onPress={() => sendReaction('angry')}
          >
            <Text style={styles.reactionEmoji}>😡</Text>
          </TouchableOpacity>
        </View>

        {/* Controles principais */}
        <View style={styles.mainControls}>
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
            style={styles.controlButton}
            onPress={() => {
              // Compartilhar live
              Alert.alert('Compartilhar', 'Funcionalidade de compartilhamento em desenvolvimento');
            }}
          >
            <Ionicons name="share" size={24} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlButton, styles.leaveButton]}
            onPress={leaveLive}
          >
            <Ionicons name="exit" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Loading Screen
  loadingContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  loadingContent: {
    alignItems: 'center',
    marginBottom: 60,
  },
  loadingText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 20,
    textAlign: 'center',
  },
  loadingSubtext: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 10,
    textAlign: 'center',
  },
  cancelButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // Main Screen
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  videoContainer: {
    flex: 1,
    position: 'relative',
  },
  remoteVideo: {
    flex: 1,
    backgroundColor: '#000',
  },
  noVideoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  noVideoText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    marginTop: 20,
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
    alignItems: 'flex-start',
    paddingTop: StatusBar.currentHeight + 10,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  backButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 8,
    borderRadius: 20,
    marginRight: 15,
  },
  liveInfo: {
    flex: 1,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,0,0,0.8)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    alignSelf: 'flex-start',
    marginBottom: 8,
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
  liveTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  viewerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    alignSelf: 'flex-start',
  },
  viewerCount: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 5,
  },

  // Creator Info
  creatorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginHorizontal: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 15,
    borderRadius: 15,
  },
  creatorAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  creatorInitial: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  creatorDetails: {
    flex: 1,
  },
  creatorName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  creatorDescription: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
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
    bottom: 140,
    width: width * 0.7,
    backgroundColor: 'rgba(0,0,0,0.8)',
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
    flexWrap: 'wrap',
  },
  reactionButton: {
    marginHorizontal: 8,
    marginVertical: 5,
    padding: 5,
  },
  mainControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 15,
  },
  controlButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 15,
    borderRadius: 25,
    position: 'relative',
  },
  controlButtonActive: {
    backgroundColor: Colors.primary,
  },
  leaveButton: {
    backgroundColor: Colors.danger,
  },
});
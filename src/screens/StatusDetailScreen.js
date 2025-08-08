import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  TextInput,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function StatusDetailScreen({ route, navigation }) {
  const { contactId, contactName, contactAvatar, statusCount, isMyStatus } = route.params;
  
  const [currentStatusIndex, setCurrentStatusIndex] = useState(0);
  const [replyText, setReplyText] = useState('');
  const [showReplyInput, setShowReplyInput] = useState(false);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const [isPaused, setIsPaused] = useState(false);

  // Status simulados
  const statusList = [
    {
      id: '1',
      type: 'text',
      content: 'Bom dia! ☀️\nTenha um ótimo dia!',
      backgroundColor: '#25D366',
      textColor: '#fff',
      timestamp: Date.now() - 300000,
      views: isMyStatus ? 15 : undefined,
    },
    {
      id: '2',
      type: 'image',
      content: '🏖️ Aproveitando o fim de semana na praia!',
      imageUri: 'https://via.placeholder.com/400x600/87CEEB/000000?text=Praia',
      timestamp: Date.now() - 600000,
      views: isMyStatus ? 23 : undefined,
    },
    {
      id: '3',
      type: 'video',
      content: '🎵 Música do momento',
      videoUri: 'video_placeholder',
      timestamp: Date.now() - 900000,
      views: isMyStatus ? 8 : undefined,
    },
  ];

  const currentStatus = statusList[currentStatusIndex] || statusList[0];

  useEffect(() => {
    startProgress();
    return () => {
      progressAnim.stopAnimation();
    };
  }, [currentStatusIndex]);

  const startProgress = () => {
    progressAnim.setValue(0);
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 5000, // 5 segundos por status
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished && !isPaused) {
        handleNextStatus();
      }
    });
  };

  const pauseProgress = () => {
    setIsPaused(true);
    progressAnim.stopAnimation();
  };

  const resumeProgress = () => {
    setIsPaused(false);
    startProgress();
  };

  const handleNextStatus = () => {
    if (currentStatusIndex < statusList.length - 1) {
      setCurrentStatusIndex(prev => prev + 1);
    } else {
      navigation.goBack();
    }
  };

  const handlePreviousStatus = () => {
    if (currentStatusIndex > 0) {
      setCurrentStatusIndex(prev => prev - 1);
    } else {
      navigation.goBack();
    }
  };

  const handleSendReply = () => {
    if (!replyText.trim()) return;

    Alert.alert(
      'Resposta Enviada',
      `Sua resposta "${replyText}" foi enviada para ${contactName}`,
      [{ text: 'OK', onPress: () => setReplyText('') }]
    );
    setShowReplyInput(false);
  };

  const formatTime = (timestamp) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    
    if (hours > 0) {
      return `${hours}h`;
    } else {
      return `${minutes}m`;
    }
  };

  const renderStatusContent = () => {
    switch (currentStatus.type) {
      case 'text':
        return (
          <LinearGradient
            colors={[currentStatus.backgroundColor, currentStatus.backgroundColor + '80']}
            style={styles.textStatusContainer}
          >
            <Text style={[styles.textStatusContent, { color: currentStatus.textColor }]}>
              {currentStatus.content}
            </Text>
          </LinearGradient>
        );
      
      case 'image':
        return (
          <View style={styles.imageStatusContainer}>
            <Image 
              source={{ uri: currentStatus.imageUri }} 
              style={styles.statusImage}
              resizeMode="cover"
            />
            {currentStatus.content && (
              <View style={styles.captionOverlay}>
                <Text style={styles.captionText}>{currentStatus.content}</Text>
              </View>
            )}
          </View>
        );
      
      case 'video':
        return (
          <View style={styles.videoStatusContainer}>
            <View style={styles.videoPlaceholder}>
              <Ionicons name="play-circle" size={80} color="#fff" />
              <Text style={styles.videoText}>Toque para reproduzir</Text>
            </View>
            {currentStatus.content && (
              <View style={styles.captionOverlay}>
                <Text style={styles.captionText}>{currentStatus.content}</Text>
              </View>
            )}
          </View>
        );
      
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {/* Barra de progresso */}
      <View style={styles.progressContainer}>
        {statusList.map((_, index) => (
          <View key={index} style={styles.progressBarBackground}>
            <Animated.View
              style={[
                styles.progressBar,
                {
                  width: index === currentStatusIndex 
                    ? progressAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0%', '100%'],
                      })
                    : index < currentStatusIndex ? '100%' : '0%'
                }
              ]}
            />
          </View>
        ))}
      </View>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        
        <View style={styles.headerInfo}>
          <Text style={styles.headerAvatar}>{contactAvatar}</Text>
          <View style={styles.headerText}>
            <Text style={styles.headerName}>{contactName}</Text>
            <Text style={styles.headerTime}>
              {formatTime(currentStatus.timestamp)}
              {isMyStatus && currentStatus.views && ` • ${currentStatus.views} visualizações`}
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.moreButton}>
          <Ionicons name="ellipsis-vertical" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Área de toque para navegação */}
      <View style={styles.touchArea}>
        <TouchableOpacity
          style={styles.leftTouch}
          onPress={handlePreviousStatus}
          onPressIn={pauseProgress}
          onPressOut={resumeProgress}
        />
        <TouchableOpacity
          style={styles.rightTouch}
          onPress={handleNextStatus}
          onPressIn={pauseProgress}
          onPressOut={resumeProgress}
        />
      </View>

      {/* Conteúdo do status */}
      <View style={styles.statusContent}>
        {renderStatusContent()}
      </View>

      {/* Footer - apenas para status de outros usuários */}
      {!isMyStatus && (
        <View style={styles.footer}>
          {showReplyInput ? (
            <View style={styles.replyContainer}>
              <TextInput
                style={styles.replyInput}
                value={replyText}
                onChangeText={setReplyText}
                placeholder={`Responder para ${contactName}...`}
                placeholderTextColor="#999"
                multiline
                maxLength={500}
                autoFocus
              />
              <TouchableOpacity
                style={styles.sendReplyButton}
                onPress={handleSendReply}
              >
                <Ionicons name="send" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.replyButton}
              onPress={() => setShowReplyInput(true)}
            >
              <Ionicons name="arrow-up" size={20} color="#fff" />
              <Text style={styles.replyButtonText}>Responder</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  progressContainer: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 10,
  },
  progressBarBackground: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 1,
    borderRadius: 1,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  backButton: {
    marginRight: 15,
  },
  headerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerAvatar: {
    fontSize: 30,
    marginRight: 10,
  },
  headerText: {
    flex: 1,
  },
  headerName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerTime: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
  },
  moreButton: {
    padding: 5,
  },
  touchArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    zIndex: 1,
  },
  leftTouch: {
    flex: 1,
  },
  rightTouch: {
    flex: 1,
  },
  statusContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textStatusContainer: {
    width: width - 40,
    minHeight: 300,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  textStatusContent: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 32,
  },
  imageStatusContainer: {
    width: width,
    height: height * 0.7,
    position: 'relative',
  },
  statusImage: {
    width: '100%',
    height: '100%',
  },
  videoStatusContainer: {
    width: width,
    height: height * 0.7,
    position: 'relative',
  },
  videoPlaceholder: {
    flex: 1,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 10,
  },
  captionOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 20,
  },
  captionText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    paddingBottom: 30,
  },
  replyContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  replyInput: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    maxHeight: 100,
    marginRight: 10,
  },
  sendReplyButton: {
    backgroundColor: '#25D366',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  replyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  replyButtonText: {
    color: '#fff',
    fontSize: 16,
    marginLeft: 8,
  },
});
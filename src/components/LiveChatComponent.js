import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';

export default function LiveChatComponent({
  messages = [],
  onSendMessage,
  isVisible = false,
  onToggleVisibility,
  style,
  placeholder = "Digite uma mensagem...",
  maxHeight = 400,
}) {
  const [message, setMessage] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const flatListRef = useRef(null);
  const slideAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animar entrada/saída do chat
    Animated.timing(slideAnimation, {
      toValue: isVisible ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isVisible]);

  useEffect(() => {
    // Contar mensagens não lidas quando o chat está fechado
    if (!isVisible && messages.length > 0) {
      setUnreadCount(prev => prev + 1);
    } else if (isVisible) {
      setUnreadCount(0);
      // Auto scroll para última mensagem quando abrir
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length, isVisible]);

  useEffect(() => {
    // Auto scroll quando receber nova mensagem e chat estiver visível
    if (isVisible && messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages, isVisible]);

  const handleSendMessage = () => {
    if (message.trim() && onSendMessage) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderMessage = ({ item, index }) => {
    const isSystemMessage = item.type === 'system';
    const isOwnMessage = item.isOwn;

    if (isSystemMessage) {
      return (
        <View style={styles.systemMessage}>
          <Text style={styles.systemMessageText}>{item.message}</Text>
        </View>
      );
    }

    return (
      <View style={[
        styles.messageContainer,
        isOwnMessage && styles.ownMessageContainer
      ]}>
        {!isOwnMessage && (
          <View style={styles.messageHeader}>
            <Text style={styles.senderName}>{item.sender.name}</Text>
            <Text style={styles.messageTime}>{formatTime(item.timestamp)}</Text>
          </View>
        )}
        
        <View style={[
          styles.messageBubble,
          isOwnMessage ? styles.ownMessageBubble : styles.otherMessageBubble
        ]}>
          <Text style={[
            styles.messageText,
            isOwnMessage ? styles.ownMessageText : styles.otherMessageText
          ]}>
            {item.message}
          </Text>
        </View>
        
        {isOwnMessage && (
          <Text style={styles.ownMessageTime}>{formatTime(item.timestamp)}</Text>
        )}
      </View>
    );
  };

  const renderEmptyChat = () => (
    <View style={styles.emptyChatContainer}>
      <Ionicons name="chatbubbles-outline" size={40} color="rgba(255,255,255,0.3)" />
      <Text style={styles.emptyChatText}>
        Seja o primeiro a comentar!
      </Text>
    </View>
  );

  if (!isVisible) {
    return (
      <TouchableOpacity
        style={[styles.chatToggleButton, style]}
        onPress={onToggleVisibility}
      >
        <Ionicons name="chatbubble" size={24} color="#fff" />
        {unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadBadgeText}>
              {unreadCount > 99 ? '99+' : unreadCount}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <Animated.View
      style={[
        styles.chatContainer,
        style,
        {
          maxHeight,
          transform: [
            {
              translateX: slideAnimation.interpolate({
                inputRange: [0, 1],
                outputRange: [-300, 0]
              })
            }
          ],
          opacity: slideAnimation
        }
      ]}
    >
      {/* Header do chat */}
      <View style={styles.chatHeader}>
        <View style={styles.chatHeaderLeft}>
          <Ionicons name="chatbubbles" size={20} color="#fff" />
          <Text style={styles.chatTitle}>Chat ao vivo</Text>
          {messages.length > 0 && (
            <Text style={styles.messageCount}>({messages.length})</Text>
          )}
        </View>
        
        <TouchableOpacity
          style={styles.closeButton}
          onPress={onToggleVisibility}
        >
          <Ionicons name="close" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Lista de mensagens */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        style={styles.messagesList}
        contentContainerStyle={[
          styles.messagesContent,
          messages.length === 0 && styles.emptyMessagesContent
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyChat}
        onContentSizeChange={() => {
          // Auto scroll quando o conteúdo mudar
          flatListRef.current?.scrollToEnd({ animated: true });
        }}
      />

      {/* Input de mensagem */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.inputContainer}
      >
        <View style={styles.inputRow}>
          <TextInput
            style={styles.messageInput}
            placeholder={placeholder}
            placeholderTextColor="rgba(255,255,255,0.6)"
            value={message}
            onChangeText={setMessage}
            onSubmitEditing={handleSendMessage}
            returnKeyType="send"
            multiline={false}
            maxLength={500}
          />
          
          <TouchableOpacity
            style={[
              styles.sendButton,
              !message.trim() && styles.sendButtonDisabled
            ]}
            onPress={handleSendMessage}
            disabled={!message.trim()}
          >
            <Ionicons 
              name="send" 
              size={20} 
              color={message.trim() ? Colors.primary : 'rgba(255,255,255,0.5)'} 
            />
          </TouchableOpacity>
        </View>
        
        {/* Contador de caracteres */}
        {message.length > 400 && (
          <Text style={styles.characterCount}>
            {message.length}/500
          </Text>
        )}
      </KeyboardAvoidingView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Toggle Button (quando fechado)
  chatToggleButton: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 15,
    borderRadius: 25,
    position: 'relative',
  },
  unreadBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: Colors.danger,
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#000',
  },
  unreadBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },

  // Chat Container (quando aberto)
  chatContainer: {
    backgroundColor: 'rgba(0,0,0,0.85)',
    borderRadius: 15,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },

  // Header
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  chatHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  messageCount: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    marginLeft: 5,
  },
  closeButton: {
    padding: 5,
  },

  // Messages List
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  emptyMessagesContent: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyChatContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyChatText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    marginTop: 10,
    textAlign: 'center',
  },

  // Messages
  messageContainer: {
    marginVertical: 4,
  },
  ownMessageContainer: {
    alignItems: 'flex-end',
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  senderName: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 8,
  },
  messageTime: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
  },
  messageBubble: {
    maxWidth: '80%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 15,
  },
  otherMessageBubble: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderBottomLeftRadius: 4,
  },
  ownMessageBubble: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 18,
  },
  otherMessageText: {
    color: '#fff',
  },
  ownMessageText: {
    color: '#fff',
  },
  ownMessageTime: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    marginTop: 2,
    marginRight: 5,
  },

  // System Messages
  systemMessage: {
    alignItems: 'center',
    marginVertical: 8,
  },
  systemMessageText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    fontStyle: 'italic',
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },

  // Input
  inputContainer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 15,
  },
  messageInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    color: '#fff',
    fontSize: 14,
    maxHeight: 80,
    marginRight: 10,
  },
  sendButton: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  characterCount: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    textAlign: 'right',
    paddingHorizontal: 15,
    paddingBottom: 10,
  },
});
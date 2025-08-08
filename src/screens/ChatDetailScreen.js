import React, { useState, useRef, useEffect, useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Audio } from 'expo-av';
import Colors from '../constants/Colors';
import { UserContext } from '../context/UserContext';
import ApiService from '../services/ApiService';
import SocketService from '../services/SocketService';
import NotificationService from '../services/NotificationService';

export default function ChatDetailScreen({ route, navigation }) {
  const { contactId, contactName, contactAvatar, isOnline } = route.params;
  const { user } = useContext(UserContext);
  const [messages, setMessages] = useState([
    {
      id: '1',
      text: 'Oi! Como você está?',
      sender: 'other',
      time: '14:30',
      type: 'text',
    },
    {
      id: '2',
      text: 'Estou bem, obrigado! E você?',
      sender: 'me',
      time: '14:31',
      type: 'text',
    },
    {
      id: '3',
      text: '🎵 Áudio (0:15)',
      sender: 'other',
      time: '14:32',
      type: 'audio',
      duration: 15,
    },
  ]);
  
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState(null);
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [isBlocked, setIsBlocked] = useState(false);
  const [showAttachmentModal, setShowAttachmentModal] = useState(false);
  const flatListRef = useRef();

  useEffect(() => {
    checkBlockStatus();
    
    // Definir conversa atual para notificações
    SocketService.setCurrentConversation(contactId);
    
    // Limpar badge de notificações quando entrar no chat
    NotificationService.clearBadge();
    
    navigation.setOptions({
      headerTitle: () => (
        <View style={styles.headerTitle}>
          <Text style={styles.headerName}>{contactName}</Text>
          {isOnline && <Text style={styles.headerStatus}>online</Text>}
        </View>
      ),
      headerRight: () => (
        <View style={styles.headerButtons}>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => handleVideoCall()}
          >
            <Ionicons name="videocam" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => handleVoiceCall()}
          >
            <Ionicons name="call" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => setShowOptionsModal(true)}
          >
            <Ionicons name="ellipsis-vertical" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      ),
    });

    // Cleanup quando sair da tela
    return () => {
      SocketService.clearCurrentConversation();
    };
  }, [contactName, isOnline, contactId]);

  const checkBlockStatus = async () => {
    try {
      if (user?.id && contactId) {
        const response = await ApiService.isUserBlocked(user.id, contactId);
        setIsBlocked(response.isBlocked);
      }
    } catch (error) {
      console.error('Erro ao verificar status de bloqueio:', error);
    }
  };

  const sendMessage = (messageData) => {
    const newMessage = {
      id: Date.now().toString(),
      sender: 'me',
      time: new Date().toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      ...messageData,
    };
    
    setMessages(prev => [...prev, newMessage]);
    setInputText('');
    
    // Scroll para a última mensagem
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleSendText = () => {
    if (inputText.trim()) {
      sendMessage({
        text: inputText.trim(),
        type: 'text',
      });
    }
  };

  const handleAttachmentPress = () => {
    setShowAttachmentModal(true);
  };

  const handleVideoCall = () => {
    Alert.alert(
      'Videochamada',
      `Iniciar videochamada com ${contactName}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Chamar',
          onPress: () => {
            navigation.navigate('VideoCall', { 
              contactName: contactName,
              contactId: contactId,
              isGroup: false,
              isIncoming: false
            });
          },
        },
      ]
    );
  };

  const handleVoiceCall = () => {
    Alert.alert(
      'Chamada de Voz',
      `Iniciando chamada de voz com ${contactName}...`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Chamar',
          onPress: () => {
            // Aqui seria implementada a lógica real de chamada de voz
            // Por enquanto, simula o início da chamada
            Alert.alert('Chamada de Voz', 'Conectando... (Funcionalidade em desenvolvimento)');
          },
        },
      ]
    );
  };

  const handleSendImage = async () => {
    setShowAttachmentModal(false);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      sendMessage({
        text: '📷 Foto',
        type: 'image',
        imageUri: result.assets[0].uri,
      });
    }
  };

  const handleSendCamera = async () => {
    setShowAttachmentModal(false);
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      sendMessage({
        text: '📷 Foto',
        type: 'image',
        imageUri: result.assets[0].uri,
      });
    }
  };

  const handleSendDocument = async () => {
    setShowAttachmentModal(false);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        const fileSize = (file.size / (1024 * 1024)).toFixed(2); // Tamanho em MB
        
        sendMessage({
          text: `📄 ${file.name} (${fileSize} MB)`,
          type: 'document',
          fileUri: file.uri,
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.mimeType,
        });
      }
    } catch (error) {
      console.error('Erro ao selecionar documento:', error);
      Alert.alert('Erro', 'Não foi possível selecionar o arquivo');
    }
  };

  const handleSendAudio = async () => {
    setShowAttachmentModal(false);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        const fileSize = (file.size / (1024 * 1024)).toFixed(2); // Tamanho em MB
        
        sendMessage({
          text: `🎵 ${file.name} (${fileSize} MB)`,
          type: 'audio',
          fileUri: file.uri,
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.mimeType,
        });
      }
    } catch (error) {
      console.error('Erro ao selecionar áudio:', error);
      Alert.alert('Erro', 'Não foi possível selecionar o arquivo de áudio');
    }
  };

  const handleSendVideo = async () => {
    setShowAttachmentModal(false);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'video/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        const fileSize = (file.size / (1024 * 1024)).toFixed(2); // Tamanho em MB
        
        sendMessage({
          text: `🎬 ${file.name} (${fileSize} MB)`,
          type: 'video',
          fileUri: file.uri,
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.mimeType,
        });
      }
    } catch (error) {
      console.error('Erro ao selecionar vídeo:', error);
      Alert.alert('Erro', 'Não foi possível selecionar o arquivo de vídeo');
    }
  };

  const startRecording = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status !== 'granted') {
        Alert.alert('Erro', 'Permissão de áudio negada');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RECORDING_OPTIONS_PRESET_HIGH_QUALITY
      );
      
      setRecording(recording);
      setIsRecording(true);
    } catch (err) {
      console.error('Erro ao iniciar gravação:', err);
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    setIsRecording(false);
    await recording.stopAndUnloadAsync();
    
    const uri = recording.getURI();
    setRecording(null);
    
    sendMessage({
      text: '🎵 Áudio',
      type: 'audio',
      audioUri: uri,
      duration: Math.floor(Math.random() * 60) + 1, // Duração simulada
    });
  };

  const handleLongPress = (message) => {
    if (message.sender === 'me') {
      setSelectedMessage(message);
      setShowDeleteModal(true);
    }
  };

  const deleteMessage = (deleteType) => {
    if (deleteType === 'for_me') {
      setMessages(prev => prev.filter(msg => msg.id !== selectedMessage.id));
    } else if (deleteType === 'for_everyone') {
      setMessages(prev => prev.map(msg => 
        msg.id === selectedMessage.id 
          ? { ...msg, text: '🚫 Esta mensagem foi apagada', deleted: true }
          : msg
      ));
    }
    setShowDeleteModal(false);
    setSelectedMessage(null);
  };

  const handleBlockUser = () => {
    Alert.alert(
      'Bloquear Contato',
      `Tem certeza que deseja bloquear ${contactName}? Você não receberá mais mensagens desta pessoa.`,
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Bloquear',
          style: 'destructive',
          onPress: blockUser
        }
      ]
    );
  };

  const handleUnblockUser = () => {
    Alert.alert(
      'Desbloquear Contato',
      `Deseja desbloquear ${contactName}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Desbloquear',
          onPress: unblockUser
        }
      ]
    );
  };

  const blockUser = async () => {
    try {
      await ApiService.blockUser(user.id, contactId);
      setIsBlocked(true);
      setShowOptionsModal(false);
      Alert.alert('Sucesso', `${contactName} foi bloqueado`);
    } catch (error) {
      console.error('Erro ao bloquear usuário:', error);
      Alert.alert('Erro', 'Não foi possível bloquear o usuário');
    }
  };

  const unblockUser = async () => {
    try {
      await ApiService.unblockUser(user.id, contactId);
      setIsBlocked(false);
      setShowOptionsModal(false);
      Alert.alert('Sucesso', `${contactName} foi desbloqueado`);
    } catch (error) {
      console.error('Erro ao desbloquear usuário:', error);
      Alert.alert('Erro', 'Não foi possível desbloquear o usuário');
    }
  };

  const renderMessage = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.messageContainer,
        item.sender === 'me' ? styles.myMessage : styles.otherMessage,
      ]}
      onLongPress={() => handleLongPress(item)}
    >
      <View style={styles.messageContent}>
        <Text style={[
          styles.messageText,
          item.sender === 'me' ? styles.myMessageText : styles.otherMessageText,
          item.deleted && styles.deletedMessageText,
        ]}>
          {item.text}
        </Text>
        <Text style={[
          styles.messageTime,
          item.sender === 'me' ? styles.myMessageTime : styles.otherMessageTime,
        ]}>
          {item.time}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        style={styles.messagesList}
        contentContainerStyle={styles.messagesContainer}
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.inputContainer}>
        <TouchableOpacity
          style={styles.attachButton}
          onPress={handleAttachmentPress}
        >
          <Ionicons name="attach" size={24} color="#666" />
        </TouchableOpacity>
        
        <View style={styles.textInputContainer}>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Digite uma mensagem..."
            placeholderTextColor="#999"
            multiline
            maxLength={1000}
          />
        </View>
        
        {inputText.trim() ? (
          <TouchableOpacity
            style={styles.sendButton}
            onPress={handleSendText}
          >
            <Ionicons name="send" size={20} color="#fff" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.audioButton, isRecording && styles.recordingButton]}
            onPressIn={startRecording}
            onPressOut={stopRecording}
          >
            <Ionicons 
              name={isRecording ? "stop" : "mic"} 
              size={20} 
              color="#fff" 
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Modal de opções do chat */}
      <Modal
        visible={showOptionsModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowOptionsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.optionsModal}>
            <Text style={styles.optionsModalTitle}>Opções do Chat</Text>
            
            {isBlocked ? (
              <TouchableOpacity
                style={styles.optionButton}
                onPress={handleUnblockUser}
              >
                <Ionicons name="person-add" size={20} color={Colors.success} />
                <Text style={[styles.optionText, { color: Colors.success }]}>
                  Desbloquear {contactName}
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.optionButton}
                onPress={handleBlockUser}
              >
                <Ionicons name="person-remove" size={20} color={Colors.danger} />
                <Text style={[styles.optionText, { color: Colors.danger }]}>
                  Bloquear {contactName}
                </Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity
              style={styles.cancelOption}
              onPress={() => setShowOptionsModal(false)}
            >
              <Text style={styles.cancelOptionText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal de exclusão de mensagem */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.deleteModal}>
            <Text style={styles.deleteModalTitle}>Apagar mensagem</Text>
            
            <TouchableOpacity
              style={styles.deleteOption}
              onPress={() => deleteMessage('for_me')}
            >
              <Text style={styles.deleteOptionText}>Apagar para mim</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.deleteOption}
              onPress={() => deleteMessage('for_everyone')}
            >
              <Text style={styles.deleteOptionText}>Apagar para todos</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.cancelOption}
              onPress={() => setShowDeleteModal(false)}
            >
              <Text style={styles.cancelOptionText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal de anexos */}
      <Modal
        visible={showAttachmentModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAttachmentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.attachmentModal}>
            <Text style={styles.attachmentModalTitle}>Enviar Anexo</Text>
            
            <View style={styles.attachmentGrid}>
              <TouchableOpacity
                style={styles.attachmentOption}
                onPress={handleSendCamera}
              >
                <View style={[styles.attachmentIcon, { backgroundColor: '#FF6B6B' }]}>
                  <Ionicons name="camera" size={24} color="#fff" />
                </View>
                <Text style={styles.attachmentText}>Câmera</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.attachmentOption}
                onPress={handleSendImage}
              >
                <View style={[styles.attachmentIcon, { backgroundColor: '#4ECDC4' }]}>
                  <Ionicons name="image" size={24} color="#fff" />
                </View>
                <Text style={styles.attachmentText}>Galeria</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.attachmentOption}
                onPress={handleSendDocument}
              >
                <View style={[styles.attachmentIcon, { backgroundColor: '#45B7D1' }]}>
                  <Ionicons name="document" size={24} color="#fff" />
                </View>
                <Text style={styles.attachmentText}>Documento</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.attachmentOption}
                onPress={handleSendAudio}
              >
                <View style={[styles.attachmentIcon, { backgroundColor: '#96CEB4' }]}>
                  <Ionicons name="musical-notes" size={24} color="#fff" />
                </View>
                <Text style={styles.attachmentText}>Música</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.attachmentOption}
                onPress={handleSendVideo}
              >
                <View style={[styles.attachmentIcon, { backgroundColor: '#FFEAA7' }]}>
                  <Ionicons name="videocam" size={24} color="#fff" />
                </View>
                <Text style={styles.attachmentText}>Vídeo</Text>
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity
              style={styles.cancelOption}
              onPress={() => setShowAttachmentModal(false)}
            >
              <Text style={styles.cancelOptionText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerTitle: {
    alignItems: 'center',
  },
  headerName: {
    color: Colors.textLight,
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerStatus: {
    color: Colors.textLight,
    fontSize: 12,
    opacity: 0.8,
  },
  headerButtons: {
    flexDirection: 'row',
  },
  headerButton: {
    marginLeft: 15,
  },
  messagesList: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  messageContainer: {
    marginVertical: 2,
    maxWidth: '80%',
  },
  myMessage: {
    alignSelf: 'flex-end',
    backgroundColor: Colors.messageSent,
    borderRadius: 18,
    borderBottomRightRadius: 4,
  },
  otherMessage: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.messageReceived,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
  },
  messageContent: {
    padding: 12,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  myMessageText: {
    color: Colors.messageText,
  },
  otherMessageText: {
    color: Colors.messageTextReceived,
  },
  deletedMessageText: {
    fontStyle: 'italic',
    color: Colors.textMuted,
  },
  messageTime: {
    fontSize: 11,
    marginTop: 4,
  },
  myMessageTime: {
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'right',
  },
  otherMessageTime: {
    color: Colors.textSecondary,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: Colors.background,
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  textInputContainer: {
    flex: 1,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    maxHeight: 100,
  },
  textInput: {
    fontSize: 16,
    color: Colors.text,
    minHeight: 20,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordButton: {
    backgroundColor: Colors.danger,
  },
  attachButton: {
    marginRight: 10,
    padding: 8,
  },
  audioButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordingButton: {
    backgroundColor: Colors.danger,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderRadius: 10,
    padding: 20,
    width: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: Colors.text,
  },
  modalButton: {
    padding: 15,
    borderRadius: 8,
    marginVertical: 5,
    alignItems: 'center',
  },
  deleteForMeButton: {
    backgroundColor: Colors.backgroundSecondary,
  },
  deleteForEveryoneButton: {
    backgroundColor: Colors.danger,
  },
  cancelButton: {
    backgroundColor: Colors.textSecondary,
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  deleteForMeText: {
    color: Colors.text,
  },
  deleteForEveryoneText: {
    color: Colors.textLight,
  },
  cancelText: {
    color: Colors.textLight,
  },
  optionsModal: {
    backgroundColor: Colors.background,
    borderRadius: 15,
    padding: 20,
    width: '80%',
    maxWidth: 300,
  },
  optionsModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: Colors.text,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    marginVertical: 5,
    backgroundColor: Colors.backgroundSecondary,
  },
  optionText: {
    fontSize: 16,
    marginLeft: 10,
    fontWeight: '500',
  },
  deleteModal: {
    backgroundColor: Colors.background,
    borderRadius: 15,
    padding: 20,
    width: '80%',
    maxWidth: 300,
  },
  deleteModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: Colors.text,
  },
  deleteOption: {
    padding: 15,
    borderRadius: 10,
    marginVertical: 5,
    backgroundColor: Colors.backgroundSecondary,
  },
  deleteOptionText: {
    fontSize: 16,
    textAlign: 'center',
    color: Colors.text,
  },
  cancelOption: {
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
    backgroundColor: Colors.textSecondary,
  },
  cancelOptionText: {
    fontSize: 16,
    textAlign: 'center',
    color: Colors.textLight,
    fontWeight: '500',
  },
  attachmentModal: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    width: '100%',
    position: 'absolute',
    bottom: 0,
  },
  attachmentModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: Colors.text,
  },
  attachmentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  attachmentOption: {
    alignItems: 'center',
    marginVertical: 10,
    width: '30%',
  },
  attachmentIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  attachmentText: {
    fontSize: 12,
    color: Colors.text,
    textAlign: 'center',
  },
});
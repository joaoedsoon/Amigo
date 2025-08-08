import React, { useState, useRef, useEffect } from 'react';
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
import SocketService from '../services/SocketService';
import NotificationService from '../services/NotificationService';

export default function GroupChatScreen({ route, navigation }) {
  const { 
    groupId, 
    groupName, 
    groupAvatar, 
    participants = [], 
    adminId = null,
    createdBy = null,
    groupRules = {}
  } = route.params;
  
  // Verificar se o usuário atual é o administrador
  const isAdmin = adminId === 'me' || createdBy === 'me';
  
  const [messages, setMessages] = useState([
    {
      id: '1',
      text: 'Bem-vindos ao grupo!',
      sender: 'João Silva',
      senderId: '1',
      time: '14:30',
      type: 'text',
    },
    {
      id: '2',
      text: 'Obrigado por me adicionar!',
      sender: 'me',
      senderId: 'me',
      time: '14:31',
      type: 'text',
    },
    {
      id: '3',
      text: 'Vamos marcar um encontro?',
      sender: 'Maria Santos',
      senderId: '2',
      time: '14:32',
      type: 'text',
    },
  ]);
  
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showParticipants, setShowParticipants] = useState(false);
  const [showAttachmentModal, setShowAttachmentModal] = useState(false);
  const flatListRef = useRef();

  const groupParticipants = [
    { 
      id: 'me', 
      name: 'Você', 
      avatar: '😊', 
      isAdmin: isAdmin 
    },
    { 
      id: '1', 
      name: 'João Silva', 
      avatar: '👨', 
      isAdmin: adminId === '1' || createdBy === '1' 
    },
    { 
      id: '2', 
      name: 'Maria Santos', 
      avatar: '👩', 
      isAdmin: adminId === '2' || createdBy === '2' 
    },
    { 
      id: '3', 
      name: 'Ana Costa', 
      avatar: '👩‍🦱', 
      isAdmin: adminId === '3' || createdBy === '3' 
    },
    ...participants.map(p => ({
      ...p,
      isAdmin: adminId === p.id || createdBy === p.id
    })),
  ];

  useEffect(() => {
    // Definir conversa atual para notificações
    SocketService.setCurrentConversation(groupId);
    
    // Limpar badge de notificações quando entrar no grupo
    NotificationService.clearBadge();
    
    navigation.setOptions({
      headerTitle: () => (
        <TouchableOpacity 
          style={styles.headerTitle}
          onPress={() => setShowParticipants(true)}
        >
          <Text style={styles.headerName}>{groupName}</Text>
          <Text style={styles.headerParticipants}>
            {groupParticipants.length} participantes
          </Text>
        </TouchableOpacity>
      ),
      headerRight: () => (
        <View style={styles.headerButtons}>
          {/* Botão de Live - só aparece para administrador se a regra estiver ativa */}
          {(!groupRules.onlyAdminCanStartLive || isAdmin) && (
            <TouchableOpacity 
              style={styles.headerButton}
              onPress={() => handleStartGroupLive()}
            >
              <Ionicons name="radio" size={24} color="#FF3040" />
            </TouchableOpacity>
          )}
          
          {/* Botões de administração - só aparecem para o administrador */}
          {isAdmin && (
            <>
              <TouchableOpacity 
                style={styles.headerButton}
                onPress={() => handleAddMembers()}
              >
                <Ionicons name="person-add" size={24} color="#25D366" />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.headerButton}
                onPress={() => handleGroupSettings()}
              >
                <Ionicons name="settings" size={24} color="#fff" />
              </TouchableOpacity>
            </>
          )}
          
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
        </View>
      ),
    });

    // Cleanup quando sair da tela
    return () => {
      SocketService.clearCurrentConversation();
    };
  }, [groupName, groupParticipants.length, groupId]);

  const sendMessage = (messageData) => {
    const newMessage = {
      id: Date.now().toString(),
      sender: 'me',
      senderId: 'me',
      time: new Date().toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      ...messageData,
    };
    
    setMessages(prev => [...prev, newMessage]);
    setInputText('');
    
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
      'Videochamada em Grupo',
      `Iniciar videochamada com o grupo ${groupName}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Chamar',
          onPress: () => {
            navigation.navigate('VideoCall', { 
              contactName: groupName,
              contactId: groupId,
              isGroup: true,
              isIncoming: false
            });
          },
        },
      ]
    );
  };

  const handleVoiceCall = () => {
    Alert.alert(
      'Chamada de Voz em Grupo',
      `Iniciando chamada de voz com o grupo ${groupName}...`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Chamar',
          onPress: () => {
            // Aqui seria implementada a lógica real de chamada de voz em grupo
            // Por enquanto, simula o início da chamada
            Alert.alert('Chamada de Voz em Grupo', 'Conectando... (Funcionalidade em desenvolvimento)');
          },
        },
      ]
    );
  };

  const handleAddMembers = () => {
    // Verificar se o usuário tem permissão para adicionar membros
    if (!isAdmin && groupRules.onlyAdminCanAddMembers) {
      Alert.alert(
        'Permissão Negada',
        'Apenas o administrador do grupo pode adicionar novos membros.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Navegar para tela de seleção de contatos
    navigation.navigate('SelectContacts', {
      groupId: groupId,
      groupName: groupName,
      currentParticipants: participants,
      mode: 'add_members'
    });
  };

  const handleGroupSettings = () => {
    if (isAdmin) {
      // Opções para administrador
      Alert.alert(
        'Configurações do Grupo',
        'Escolha uma opção:',
        [
          {
            text: 'Cancelar',
            style: 'cancel'
          },
          {
            text: 'Editar Grupo',
            onPress: () => handleEditGroup()
          },
          {
            text: 'Excluir Grupo',
            style: 'destructive',
            onPress: () => handleDeleteGroup()
          }
        ]
      );
    } else {
      // Opções para membros comuns
      Alert.alert(
        'Opções do Grupo',
        'Escolha uma opção:',
        [
          {
            text: 'Cancelar',
            style: 'cancel'
          },
          {
            text: 'Sair do Grupo',
            style: 'destructive',
            onPress: () => handleLeaveGroup()
          }
        ]
      );
    }
  };

  const handleEditGroup = () => {
    Alert.alert(
      'Editar Grupo',
      'Funcionalidade de edição em desenvolvimento',
      [{ text: 'OK' }]
    );
  };

  const handleDeleteGroup = () => {
    Alert.alert(
      '⚠️ Excluir Grupo',
      `Tem certeza que deseja excluir o grupo "${groupName}"?\n\n🚨 Esta ação é IRREVERSÍVEL e irá:\n• Excluir todas as mensagens\n• Remover todos os participantes\n• Apagar o grupo permanentemente`,
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Confirmar Exclusão',
          style: 'destructive',
          onPress: () => confirmDeleteGroup()
        }
      ]
    );
  };

  const confirmDeleteGroup = async () => {
    try {
      // Aqui seria feita a chamada para a API
      // await ApiService.deleteGroup(groupId, 'me');
      
      Alert.alert(
        '✅ Grupo Excluído',
        `O grupo "${groupName}" foi excluído com sucesso.`,
        [
          {
            text: 'OK',
            onPress: () => {
              // Navegar de volta para a tela de chats
              navigation.navigate('Chats');
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert(
        '❌ Erro',
        'Não foi possível excluir o grupo. Tente novamente.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleLeaveGroup = () => {
    Alert.alert(
      '⚠️ Sair do Grupo',
      `Tem certeza que deseja sair do grupo "${groupName}"?\n\nVocê não receberá mais mensagens deste grupo.`,
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Sair do Grupo',
          style: 'destructive',
          onPress: () => confirmLeaveGroup()
        }
      ]
    );
  };

  const confirmLeaveGroup = async () => {
    try {
      // Aqui seria feita a chamada para a API
      // await ApiService.leaveGroup(groupId, 'me');
      
      Alert.alert(
        '✅ Saiu do Grupo',
        `Você saiu do grupo "${groupName}" com sucesso.`,
        [
          {
            text: 'OK',
            onPress: () => {
              // Navegar de volta para a tela de chats
              navigation.navigate('Chats');
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert(
        '❌ Erro',
        'Não foi possível sair do grupo. Tente novamente.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleStartGroupLive = () => {
    // Verificar se o usuário tem permissão para iniciar live
    if (!isAdmin && groupRules.onlyAdminCanStartLive) {
      Alert.alert(
        'Permissão Negada',
        'Apenas o administrador do grupo pode iniciar transmissões ao vivo.',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Live em Grupo',
      `Iniciar transmissão ao vivo para o grupo ${groupName}?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Iniciar Live',
          onPress: () => {
            navigation.navigate('LiveStream', {
              title: `Live do ${groupName}`,
              description: 'Transmissão ao vivo do grupo',
              type: 'group',
              groupId: groupId,
              groupName: groupName,
              allowComments: true,
              allowReactions: true,
            });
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
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      sendMessage({
        text: '📷 Foto da câmera',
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

      if (!result.canceled) {
        sendMessage({
          text: `📄 ${result.assets[0].name}`,
          type: 'document',
          fileUri: result.assets[0].uri,
          fileName: result.assets[0].name,
          fileSize: result.assets[0].size,
        });
      }
    } catch (error) {
      console.error('Erro ao selecionar documento:', error);
    }
  };

  const handleSendAudio = async () => {
    setShowAttachmentModal(false);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        sendMessage({
          text: `🎵 ${result.assets[0].name}`,
          type: 'audio',
          audioUri: result.assets[0].uri,
          fileName: result.assets[0].name,
          fileSize: result.assets[0].size,
        });
      }
    } catch (error) {
      console.error('Erro ao selecionar áudio:', error);
    }
  };

  const handleSendVideo = async () => {
    setShowAttachmentModal(false);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'video/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        sendMessage({
          text: `🎬 ${result.assets[0].name}`,
          type: 'video',
          videoUri: result.assets[0].uri,
          fileName: result.assets[0].name,
          fileSize: result.assets[0].size,
        });
      }
    } catch (error) {
      console.error('Erro ao selecionar vídeo:', error);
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
      duration: Math.floor(Math.random() * 60) + 1,
    });
  };

  const handleLongPress = (message) => {
    if (message.senderId === 'me') {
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

  const renderMessage = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.messageContainer,
        item.senderId === 'me' ? styles.myMessage : styles.otherMessage,
      ]}
      onLongPress={() => handleLongPress(item)}
    >
      {item.senderId !== 'me' && (
        <Text style={styles.senderName}>{item.sender}</Text>
      )}
      <View style={styles.messageContent}>
        <Text style={[
          styles.messageText,
          item.senderId === 'me' ? styles.myMessageText : styles.otherMessageText,
          item.deleted && styles.deletedMessageText,
        ]}>
          {item.text}
        </Text>
        <Text style={[
          styles.messageTime,
          item.senderId === 'me' ? styles.myMessageTime : styles.otherMessageTime,
        ]}>
          {item.time}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderParticipant = ({ item }) => (
    <View style={styles.participantItem}>
      <Text style={styles.participantAvatar}>{item.avatar}</Text>
      <View style={styles.participantInfo}>
        <Text style={styles.participantName}>{item.name}</Text>
        {item.isAdmin && (
          <Text style={styles.adminLabel}>Administrador</Text>
        )}
      </View>
    </View>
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
        
        <TextInput
          style={styles.textInput}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Digite uma mensagem..."
          placeholderTextColor="#999"
          multiline
          maxLength={1000}
        />
        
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

      {/* Modal de participantes */}
      <Modal
        visible={showParticipants}
        animationType="slide"
        onRequestClose={() => setShowParticipants(false)}
      >
        <View style={styles.participantsModal}>
          <View style={styles.participantsHeader}>
            <TouchableOpacity
              onPress={() => setShowParticipants(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.participantsTitle}>Participantes</Text>
            <View style={styles.placeholder} />
          </View>
          
          <FlatList
            data={groupParticipants}
            renderItem={renderParticipant}
            keyExtractor={(item) => item.id}
            style={styles.participantsList}
          />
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
            <Text style={styles.attachmentModalTitle}>Enviar arquivo</Text>
            
            <View style={styles.attachmentGrid}>
              <TouchableOpacity
                style={styles.attachmentOption}
                onPress={handleSendCamera}
              >
                <View style={[styles.attachmentIcon, { backgroundColor: '#ff6b6b' }]}>
                  <Ionicons name="camera" size={24} color="#fff" />
                </View>
                <Text style={styles.attachmentText}>Câmera</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.attachmentOption}
                onPress={handleSendImage}
              >
                <View style={[styles.attachmentIcon, { backgroundColor: '#4ecdc4' }]}>
                  <Ionicons name="image" size={24} color="#fff" />
                </View>
                <Text style={styles.attachmentText}>Galeria</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.attachmentOption}
                onPress={handleSendDocument}
              >
                <View style={[styles.attachmentIcon, { backgroundColor: '#45b7d1' }]}>
                  <Ionicons name="document" size={24} color="#fff" />
                </View>
                <Text style={styles.attachmentText}>Documento</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.attachmentOption}
                onPress={handleSendAudio}
              >
                <View style={[styles.attachmentIcon, { backgroundColor: '#f39c12' }]}>
                  <Ionicons name="musical-notes" size={24} color="#fff" />
                </View>
                <Text style={styles.attachmentText}>Música</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.attachmentOption}
                onPress={handleSendVideo}
              >
                <View style={[styles.attachmentIcon, { backgroundColor: '#9b59b6' }]}>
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
    backgroundColor: '#ECE5DD',
  },
  headerTitle: {
    alignItems: 'center',
  },
  headerName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerParticipants: {
    color: '#fff',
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
  },
  messagesContainer: {
    padding: 10,
  },
  messageContainer: {
    marginVertical: 2,
    maxWidth: '80%',
  },
  myMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#DCF8C6',
    borderRadius: 10,
    borderBottomRightRadius: 2,
  },
  otherMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: 10,
    borderBottomLeftRadius: 2,
  },
  senderName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#25D366',
    marginBottom: 2,
    marginLeft: 8,
    marginTop: 4,
  },
  messageContent: {
    padding: 8,
  },
  messageText: {
    fontSize: 16,
    marginBottom: 4,
  },
  myMessageText: {
    color: '#333',
  },
  otherMessageText: {
    color: '#333',
  },
  deletedMessageText: {
    fontStyle: 'italic',
    color: '#999',
  },
  messageTime: {
    fontSize: 11,
    alignSelf: 'flex-end',
  },
  myMessageTime: {
    color: '#666',
  },
  otherMessageTime: {
    color: '#999',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 10,
    backgroundColor: '#fff',
  },
  attachButton: {
    padding: 10,
    marginRight: 5,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 16,
  },
  sendButton: {
    backgroundColor: '#25D366',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 5,
  },
  audioButton: {
    backgroundColor: '#25D366',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 5,
  },
  recordingButton: {
    backgroundColor: '#ff4444',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteModal: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    width: '80%',
    maxWidth: 300,
  },
  deleteModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  deleteOption: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  deleteOptionText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
  cancelOption: {
    padding: 15,
    marginTop: 10,
  },
  cancelOptionText: {
    fontSize: 16,
    color: '#25D366',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  participantsModal: {
    flex: 1,
    backgroundColor: '#fff',
  },
  participantsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  closeButton: {
    padding: 5,
  },
  participantsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  placeholder: {
    width: 34,
  },
  participantsList: {
    flex: 1,
  },
  participantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  participantAvatar: {
    fontSize: 30,
    marginRight: 15,
  },
  participantInfo: {
    flex: 1,
  },
  participantName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  adminLabel: {
    fontSize: 12,
    color: '#25D366',
    marginTop: 2,
  },
  attachmentModal: {
    backgroundColor: '#fff',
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
    color: '#333',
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
    color: '#333',
    textAlign: 'center',
  },
});
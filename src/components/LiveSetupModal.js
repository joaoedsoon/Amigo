import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ScrollView,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';

export default function LiveSetupModal({
  visible = false,
  onClose,
  onStartLive,
  userContacts = [],
  userGroups = [],
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [liveType, setLiveType] = useState('contacts'); // 'contacts', 'group', 'public'
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [allowComments, setAllowComments] = useState(true);
  const [allowReactions, setAllowReactions] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setLiveType('contacts');
    setSelectedGroup(null);
    setAllowComments(true);
    setAllowReactions(true);
    setIsLoading(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleStartLive = async () => {
    // Validações
    if (!title.trim()) {
      Alert.alert('Erro', 'Por favor, digite um título para a transmissão');
      return;
    }

    if (liveType === 'group' && !selectedGroup) {
      Alert.alert('Erro', 'Por favor, selecione um grupo para a transmissão');
      return;
    }

    setIsLoading(true);

    try {
      const liveConfig = {
        title: title.trim(),
        description: description.trim(),
        type: liveType,
        groupId: liveType === 'group' ? selectedGroup?.id : null,
        groupName: liveType === 'group' ? selectedGroup?.name : null,
        allowComments,
        allowReactions,
        timestamp: new Date().toISOString(),
      };

      await onStartLive(liveConfig);
      resetForm();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível iniciar a transmissão: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const liveTypeOptions = [
    {
      id: 'contacts',
      title: 'Meus Contatos',
      subtitle: 'Visível para todos os seus contatos',
      icon: 'people',
    },
    {
      id: 'group',
      title: 'Grupo Específico',
      subtitle: 'Apenas membros do grupo selecionado',
      icon: 'people-circle',
    },
    {
      id: 'public',
      title: 'Público',
      subtitle: 'Qualquer pessoa pode assistir',
      icon: 'globe',
    },
  ];

  const renderLiveTypeOption = (option) => (
    <TouchableOpacity
      key={option.id}
      style={[
        styles.typeOption,
        liveType === option.id && styles.typeOptionSelected
      ]}
      onPress={() => setLiveType(option.id)}
    >
      <View style={styles.typeOptionLeft}>
        <View style={[
          styles.typeOptionIcon,
          liveType === option.id && styles.typeOptionIconSelected
        ]}>
          <Ionicons 
            name={option.icon} 
            size={24} 
            color={liveType === option.id ? '#fff' : Colors.primary} 
          />
        </View>
        <View style={styles.typeOptionText}>
          <Text style={[
            styles.typeOptionTitle,
            liveType === option.id && styles.typeOptionTitleSelected
          ]}>
            {option.title}
          </Text>
          <Text style={styles.typeOptionSubtitle}>
            {option.subtitle}
          </Text>
        </View>
      </View>
      
      <View style={[
        styles.radioButton,
        liveType === option.id && styles.radioButtonSelected
      ]}>
        {liveType === option.id && (
          <View style={styles.radioButtonInner} />
        )}
      </View>
    </TouchableOpacity>
  );

  const renderGroupOption = (group) => (
    <TouchableOpacity
      key={group.id}
      style={[
        styles.groupOption,
        selectedGroup?.id === group.id && styles.groupOptionSelected
      ]}
      onPress={() => setSelectedGroup(group)}
    >
      <View style={styles.groupAvatar}>
        <Text style={styles.groupAvatarText}>
          {group.name.charAt(0).toUpperCase()}
        </Text>
      </View>
      
      <View style={styles.groupInfo}>
        <Text style={styles.groupName}>{group.name}</Text>
        <Text style={styles.groupMembers}>
          {group.memberCount || 0} membros
        </Text>
      </View>
      
      <View style={[
        styles.radioButton,
        selectedGroup?.id === group.id && styles.radioButtonSelected
      ]}>
        {selectedGroup?.id === group.id && (
          <View style={styles.radioButtonInner} />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleClose}
          >
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>
          
          <Text style={styles.headerTitle}>Nova Transmissão</Text>
          
          <TouchableOpacity
            style={[
              styles.startButton,
              (!title.trim() || isLoading) && styles.startButtonDisabled
            ]}
            onPress={handleStartLive}
            disabled={!title.trim() || isLoading}
          >
            {isLoading ? (
              <Ionicons name="hourglass" size={20} color="#fff" />
            ) : (
              <Ionicons name="radio" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Informações básicas */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informações da Live</Text>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Título *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Ex: Bate-papo ao vivo"
                placeholderTextColor="rgba(255,255,255,0.6)"
                value={title}
                onChangeText={setTitle}
                maxLength={100}
              />
              <Text style={styles.characterCount}>{title.length}/100</Text>
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Descrição (opcional)</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="Descreva sobre o que será a transmissão..."
                placeholderTextColor="rgba(255,255,255,0.6)"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                maxLength={300}
              />
              <Text style={styles.characterCount}>{description.length}/300</Text>
            </View>
          </View>

          {/* Tipo de transmissão */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quem pode assistir</Text>
            {liveTypeOptions.map(renderLiveTypeOption)}
          </View>

          {/* Seleção de grupo (se aplicável) */}
          {liveType === 'group' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Selecionar Grupo</Text>
              {userGroups.length > 0 ? (
                userGroups.map(renderGroupOption)
              ) : (
                <View style={styles.emptyState}>
                  <Ionicons name="people-circle-outline" size={40} color="rgba(255,255,255,0.3)" />
                  <Text style={styles.emptyStateText}>
                    Você não participa de nenhum grupo ainda
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Configurações da live */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Configurações</Text>
            
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="chatbubble" size={20} color="#fff" />
                <View style={styles.settingText}>
                  <Text style={styles.settingTitle}>Permitir comentários</Text>
                  <Text style={styles.settingSubtitle}>
                    Espectadores podem enviar mensagens
                  </Text>
                </View>
              </View>
              <Switch
                value={allowComments}
                onValueChange={setAllowComments}
                trackColor={{ false: '#767577', true: Colors.primary }}
                thumbColor={allowComments ? '#fff' : '#f4f3f4'}
              />
            </View>
            
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Ionicons name="heart" size={20} color="#fff" />
                <View style={styles.settingText}>
                  <Text style={styles.settingTitle}>Permitir reações</Text>
                  <Text style={styles.settingSubtitle}>
                    Espectadores podem reagir com emojis
                  </Text>
                </View>
              </View>
              <Switch
                value={allowReactions}
                onValueChange={setAllowReactions}
                trackColor={{ false: '#767577', true: Colors.primary }}
                thumbColor={allowReactions ? '#fff' : '#f4f3f4'}
              />
            </View>
          </View>

          {/* Informações importantes */}
          <View style={styles.section}>
            <View style={styles.infoBox}>
              <Ionicons name="information-circle" size={20} color={Colors.primary} />
              <View style={styles.infoText}>
                <Text style={styles.infoTitle}>Dicas para uma boa transmissão:</Text>
                <Text style={styles.infoDescription}>
                  • Certifique-se de ter uma boa conexão de internet{'\n'}
                  • Teste o áudio e vídeo antes de começar{'\n'}
                  • Escolha um local bem iluminado{'\n'}
                  • Interaja com os espectadores
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  closeButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  startButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 10,
    borderRadius: 20,
  },
  startButtonDisabled: {
    opacity: 0.5,
  },

  // Content
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },

  // Inputs
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    color: '#fff',
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  characterCount: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'right',
    marginTop: 5,
  },

  // Type Options
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  typeOptionSelected: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderColor: 'rgba(255,255,255,0.3)',
  },
  typeOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  typeOptionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  typeOptionIconSelected: {
    backgroundColor: Colors.primary,
  },
  typeOptionText: {
    flex: 1,
  },
  typeOptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  typeOptionTitleSelected: {
    color: '#fff',
  },
  typeOptionSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },

  // Radio Button
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    borderColor: '#fff',
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#fff',
  },

  // Group Options
  groupOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  groupOptionSelected: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderColor: 'rgba(255,255,255,0.3)',
  },
  groupAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  groupAvatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  groupInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  groupMembers: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },

  // Settings
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: 15,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },

  // Info Box
  infoBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 15,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  infoText: {
    marginLeft: 15,
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  infoDescription: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 18,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyStateText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    marginTop: 10,
    textAlign: 'center',
  },
});
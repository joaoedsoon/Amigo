import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

export default function CreateGroupScreen({ navigation }) {
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [groupImage, setGroupImage] = useState(null);
  const [selectedContacts, setSelectedContacts] = useState([]);
  
  // Lista de contatos simulada
  const [contacts] = useState([
    { id: '1', name: 'João Silva', phone: '+55 11 99999-1111', avatar: '👨' },
    { id: '2', name: 'Maria Santos', phone: '+55 11 99999-2222', avatar: '👩' },
    { id: '3', name: 'Ana Costa', phone: '+55 11 99999-3333', avatar: '👩‍🦱' },
    { id: '4', name: 'Pedro Lima', phone: '+55 11 99999-4444', avatar: '👨‍🦲' },
    { id: '5', name: 'Carlos Oliveira', phone: '+55 11 99999-5555', avatar: '👨‍🦳' },
    { id: '6', name: 'Lucia Ferreira', phone: '+55 11 99999-6666', avatar: '👩‍🦰' },
  ]);

  const handleSelectImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setGroupImage(result.assets[0].uri);
    }
  };

  const toggleContactSelection = (contact) => {
    setSelectedContacts(prev => {
      const isSelected = prev.find(c => c.id === contact.id);
      if (isSelected) {
        return prev.filter(c => c.id !== contact.id);
      } else {
        return [...prev, contact];
      }
    });
  };

  const handleCreateGroup = () => {
    if (!groupName.trim()) {
      Alert.alert('Erro', 'Por favor, digite um nome para o grupo');
      return;
    }

    if (selectedContacts.length < 1) {
      Alert.alert('Erro', 'Selecione pelo menos um contato para o grupo');
      return;
    }

    // Criar grupo com o usuário atual como administrador único
    const groupData = {
      groupId: Date.now().toString(),
      groupName: groupName,
      groupDescription: groupDescription,
      groupImage: groupImage,
      participants: selectedContacts,
      createdBy: 'me', // ID do usuário atual
      createdAt: new Date().toISOString(),
      adminId: 'me', // Apenas o criador é administrador
      groupRules: {
        onlyAdminCanAddMembers: true,
        onlyAdminCanStartLive: true,
        onlyAdminCanManageGroup: true,
      }
    };

    Alert.alert(
      'Grupo Criado!',
      `O grupo "${groupName}" foi criado com ${selectedContacts.length} participantes.\n\n⚠️ Como criador, apenas você pode:\n• Adicionar novos membros\n• Iniciar lives no grupo\n• Gerenciar configurações`,
      [
        {
          text: 'OK',
          onPress: () => {
            // Navegar para o chat do grupo
            navigation.navigate('GroupChat', groupData);
          }
        }
      ]
    );
  };

  const renderContact = ({ item }) => {
    const isSelected = selectedContacts.find(c => c.id === item.id);
    
    return (
      <TouchableOpacity
        style={[styles.contactItem, isSelected && styles.selectedContact]}
        onPress={() => toggleContactSelection(item)}
      >
        <Text style={styles.contactAvatar}>{item.avatar}</Text>
        <View style={styles.contactInfo}>
          <Text style={styles.contactName}>{item.name}</Text>
          <Text style={styles.contactPhone}>{item.phone}</Text>
        </View>
        <View style={styles.checkboxContainer}>
          {isSelected && (
            <Ionicons name="checkmark-circle" size={24} color="#25D366" />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderSelectedContact = ({ item }) => (
    <View style={styles.selectedContactChip}>
      <Text style={styles.selectedContactAvatar}>{item.avatar}</Text>
      <Text style={styles.selectedContactName}>{item.name}</Text>
      <TouchableOpacity
        onPress={() => toggleContactSelection(item)}
        style={styles.removeContactButton}
      >
        <Ionicons name="close" size={16} color="#666" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Informações do grupo */}
      <View style={styles.groupInfoSection}>
        <TouchableOpacity
          style={styles.groupImageContainer}
          onPress={handleSelectImage}
        >
          {groupImage ? (
            <Image source={{ uri: groupImage }} style={styles.groupImage} />
          ) : (
            <View style={styles.groupImagePlaceholder}>
              <Ionicons name="camera" size={30} color="#666" />
              <Text style={styles.groupImageText}>Adicionar foto</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.groupInputs}>
          <TextInput
            style={styles.groupNameInput}
            value={groupName}
            onChangeText={setGroupName}
            placeholder="Nome do grupo"
            placeholderTextColor="#999"
            maxLength={25}
          />
          
          <TextInput
            style={styles.groupDescriptionInput}
            value={groupDescription}
            onChangeText={setGroupDescription}
            placeholder="Descrição do grupo (opcional)"
            placeholderTextColor="#999"
            maxLength={512}
            multiline
          />
        </View>
      </View>

      {/* Contatos selecionados */}
      {selectedContacts.length > 0 && (
        <View style={styles.selectedContactsSection}>
          <Text style={styles.sectionTitle}>
            Participantes: {selectedContacts.length}
          </Text>
          <FlatList
            data={selectedContacts}
            renderItem={renderSelectedContact}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.selectedContactsList}
          />
        </View>
      )}

      {/* Lista de contatos */}
      <View style={styles.contactsSection}>
        <Text style={styles.sectionTitle}>Adicionar participantes</Text>
        <FlatList
          data={contacts}
          renderItem={renderContact}
          keyExtractor={(item) => item.id}
          style={styles.contactsList}
          showsVerticalScrollIndicator={false}
        />
      </View>

      {/* Botão criar grupo */}
      <TouchableOpacity
        style={[
          styles.createButton,
          { opacity: groupName.trim() && selectedContacts.length > 0 ? 1 : 0.5 }
        ]}
        onPress={handleCreateGroup}
        disabled={!groupName.trim() || selectedContacts.length === 0}
      >
        <Text style={styles.createButtonText}>Criar Grupo</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  groupInfoSection: {
    flexDirection: 'row',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  groupImageContainer: {
    marginRight: 15,
  },
  groupImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  groupImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  groupImageText: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    textAlign: 'center',
  },
  groupInputs: {
    flex: 1,
  },
  groupNameInput: {
    fontSize: 18,
    fontWeight: 'bold',
    borderBottomWidth: 1,
    borderBottomColor: '#25D366',
    paddingBottom: 5,
    marginBottom: 15,
  },
  groupDescriptionInput: {
    fontSize: 14,
    color: '#666',
    textAlignVertical: 'top',
    maxHeight: 60,
  },
  selectedContactsSection: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  selectedContactsList: {
    maxHeight: 80,
  },
  selectedContactChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 10,
  },
  selectedContactAvatar: {
    fontSize: 20,
    marginRight: 5,
  },
  selectedContactName: {
    fontSize: 14,
    color: '#333',
    marginRight: 5,
  },
  removeContactButton: {
    padding: 2,
  },
  contactsSection: {
    flex: 1,
    padding: 15,
  },
  contactsList: {
    flex: 1,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 5,
    borderRadius: 10,
  },
  selectedContact: {
    backgroundColor: '#E8F5E8',
  },
  contactAvatar: {
    fontSize: 30,
    marginRight: 15,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  contactPhone: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  checkboxContainer: {
    width: 30,
    alignItems: 'center',
  },
  createButton: {
    backgroundColor: '#25D366',
    margin: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
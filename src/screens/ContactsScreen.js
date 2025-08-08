import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';

export default function ContactsScreen({ navigation }) {
  const [searchText, setSearchText] = useState('');
  const [contacts, setContacts] = useState([
    {
      id: '1',
      name: 'João Silva',
      phone: '+55 11 99999-1111',
      avatar: '👨',
      status: 'Disponível',
      isOnline: true,
    },
    {
      id: '2',
      name: 'Maria Santos',
      phone: '+55 11 99999-2222',
      avatar: '👩',
      status: 'Ocupado',
      isOnline: true,
    },
    {
      id: '3',
      name: 'Ana Costa',
      phone: '+55 11 99999-3333',
      avatar: '👩‍🦱',
      status: 'Estudando...',
      isOnline: false,
    },
    {
      id: '4',
      name: 'Pedro Lima',
      phone: '+55 11 99999-4444',
      avatar: '👨‍🦲',
      status: 'No trabalho',
      isOnline: true,
    },
    {
      id: '5',
      name: 'Carlos Oliveira',
      phone: '+55 11 99999-5555',
      avatar: '👨‍🦰',
      status: 'Dormindo...',
      isOnline: false,
    },
    {
      id: '6',
      name: 'Lucia Ferreira',
      phone: '+55 11 99999-6666',
      avatar: '👩‍🦳',
      status: 'Viajando',
      isOnline: false,
    },
    {
      id: '7',
      name: 'Roberto Silva',
      phone: '+55 11 99999-7777',
      avatar: '👨‍💼',
      status: 'Em reunião',
      isOnline: true,
    },
    {
      id: '8',
      name: 'Fernanda Costa',
      phone: '+55 11 99999-8888',
      avatar: '👩‍💻',
      status: 'Programando...',
      isOnline: true,
    },
  ]);

  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchText.toLowerCase()) ||
    contact.phone.includes(searchText)
  );

  const handleContactPress = (contact) => {
    Alert.alert(
      contact.name,
      'O que você gostaria de fazer?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Enviar Mensagem', 
          onPress: () => navigation.navigate('ChatDetail', { 
            contact: contact,
            chatType: 'individual'
          })
        },
        { 
          text: 'Iniciar Live', 
          onPress: () => handleStartLiveWithContact(contact)
        },
        { 
          text: 'Fazer Chamada', 
          onPress: () => Alert.alert('Chamada', `Chamando ${contact.name}...`)
        },
        { 
          text: 'Ver Perfil', 
          onPress: () => Alert.alert('Perfil', `Visualizando perfil de ${contact.name}`)
        },
      ]
    );
  };

  const handleStartLiveWithContact = (contact) => {
    navigation.navigate('LiveStream', {
      title: `Live para ${contact.name}`,
      description: 'Transmissão ao vivo privada',
      type: 'contacts',
      targetContactId: contact.id,
      targetContactName: contact.name,
      allowComments: true,
      allowReactions: true,
    });
  };

  const handleInviteContact = () => {
    Alert.alert(
      'Convidar Contatos',
      'Convide seus amigos para usar o MyFriend Messenger!',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Compartilhar', 
          onPress: () => Alert.alert('Convite', 'Link de convite compartilhado!')
        },
      ]
    );
  };

  const renderContactItem = ({ item }) => (
    <TouchableOpacity
      style={styles.contactItem}
      onPress={() => handleContactPress(item)}
    >
      <View style={styles.avatarContainer}>
        <Text style={styles.avatar}>{item.avatar}</Text>
        {item.isOnline && <View style={styles.onlineIndicator} />}
      </View>
      
      <View style={styles.contactInfo}>
        <Text style={styles.contactName}>{item.name}</Text>
        <Text style={styles.contactStatus}>{item.status}</Text>
        <Text style={styles.contactPhone}>{item.phone}</Text>
      </View>

      <View style={styles.contactActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('ChatDetail', { 
            contact: item,
            chatType: 'individual'
          })}
        >
          <Ionicons name="chatbubble" size={20} color="#25D366" />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleStartLiveWithContact(item)}
        >
          <Ionicons name="radio" size={20} color="#FF3040" />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => Alert.alert('Chamada', `Chamando ${item.name}...`)}
        >
          <Ionicons name="call" size={20} color={Colors.primary} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={Colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar contatos..."
          value={searchText}
          onChangeText={setSearchText}
          placeholderTextColor={Colors.textSecondary}
        />
        {searchText.length > 0 && (
          <TouchableOpacity onPress={() => setSearchText('')}>
            <Ionicons name="close-circle" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity style={styles.inviteButton} onPress={handleInviteContact}>
        <Ionicons name="person-add" size={20} color={Colors.primary} />
        <Text style={styles.inviteText}>Convidar Amigos</Text>
      </TouchableOpacity>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="people-outline" size={80} color="#ccc" />
      <Text style={styles.emptyTitle}>
        {searchText ? 'Nenhum contato encontrado' : 'Nenhum contato ainda'}
      </Text>
      <Text style={styles.emptyDescription}>
        {searchText 
          ? 'Tente buscar com um termo diferente'
          : 'Convide seus amigos para começar a conversar'
        }
      </Text>
      {!searchText && (
        <TouchableOpacity style={styles.inviteButtonLarge} onPress={handleInviteContact}>
          <Text style={styles.inviteButtonText}>Convidar Amigos</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredContacts}
        renderItem={renderContactItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        style={styles.contactsList}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginBottom: 15,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
  },
  inviteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  inviteText: {
    marginLeft: 8,
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '600',
  },
  contactsList: {
    flex: 1,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 15,
  },
  avatar: {
    fontSize: 40,
    width: 50,
    height: 50,
    textAlign: 'center',
    lineHeight: 50,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 25,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    backgroundColor: Colors.online,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.background,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 2,
  },
  contactStatus: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  contactPhone: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  contactActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 10,
    marginLeft: 5,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 100,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 20,
    marginBottom: 10,
  },
  emptyDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
  },
  inviteButtonLarge: {
    backgroundColor: Colors.primary,
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 30,
  },
  inviteButtonText: {
    color: Colors.textLight,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
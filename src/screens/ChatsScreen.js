import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';

export default function ChatsScreen({ navigation }) {
  const [chats, setChats] = useState([
    {
      id: '1',
      name: 'João Silva',
      lastMessage: 'Oi, tudo bem?',
      time: '14:30',
      unreadCount: 2,
      avatar: '👨',
      isOnline: true,
    },
    {
      id: '2',
      name: 'Maria Santos',
      lastMessage: 'Vamos nos encontrar hoje?',
      time: '13:45',
      unreadCount: 0,
      avatar: '👩',
      isOnline: false,
    },
    {
      id: '3',
      name: 'Grupo Família',
      lastMessage: 'Pedro: Almoço domingo?',
      time: '12:20',
      unreadCount: 5,
      avatar: '👨‍👩‍👧‍👦',
      isGroup: true,
    },
    {
      id: '4',
      name: 'Ana Costa',
      lastMessage: '🎵 Áudio',
      time: '11:15',
      unreadCount: 1,
      avatar: '👩‍🦱',
      isOnline: true,
    },
    {
      id: '5',
      name: 'Trabalho',
      lastMessage: 'Carlos: Reunião às 15h',
      time: 'Ontem',
      unreadCount: 3,
      avatar: '💼',
      isGroup: true,
    },
  ]);

  const handleChatPress = (chat) => {
    if (chat.isGroup) {
      navigation.navigate('GroupChat', {
        groupId: chat.id,
        groupName: chat.name,
        groupAvatar: chat.avatar,
      });
    } else {
      navigation.navigate('ChatDetail', {
        contactId: chat.id,
        contactName: chat.name,
        contactAvatar: chat.avatar,
        isOnline: chat.isOnline,
      });
    }
  };

  const handleNewChat = () => {
    Alert.alert(
      'Nova Conversa',
      'Escolha uma opção:',
      [
        { text: 'Conversa Individual', onPress: () => console.log('Individual') },
        { text: 'Novo Grupo', onPress: () => navigation.navigate('CreateGroup') },
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  };

  const renderChatItem = ({ item }) => (
    <TouchableOpacity
      style={styles.chatItem}
      onPress={() => handleChatPress(item)}
    >
      <View style={styles.avatarContainer}>
        <Text style={styles.avatar}>{item.avatar}</Text>
        {item.isOnline && !item.isGroup && (
          <View style={styles.onlineIndicator} />
        )}
      </View>
      
      <View style={styles.chatInfo}>
        <View style={styles.chatHeader}>
          <Text style={styles.chatName}>{item.name}</Text>
          <Text style={styles.chatTime}>{item.time}</Text>
        </View>
        <View style={styles.chatFooter}>
          <Text style={styles.lastMessage} numberOfLines={1}>
            {item.lastMessage}
          </Text>
          {item.unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>
                {item.unreadCount > 99 ? '99+' : item.unreadCount}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={chats}
        renderItem={renderChatItem}
        keyExtractor={(item) => item.id}
        style={styles.chatsList}
        showsVerticalScrollIndicator={false}
      />
      
      <TouchableOpacity
        style={styles.newChatButton}
        onPress={handleNewChat}
      >
        <Ionicons name="add" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  chatsList: {
    flex: 1,
  },
  chatItem: {
    flexDirection: 'row',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    alignItems: 'center',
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
    borderRadius: 6,
    backgroundColor: Colors.online,
    borderWidth: 2,
    borderColor: Colors.background,
  },
  chatInfo: {
    flex: 1,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  chatName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
  },
  chatTime: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  chatFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    fontSize: 14,
    color: Colors.textSecondary,
    flex: 1,
    marginRight: 10,
  },
  unreadBadge: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    color: Colors.textLight,
    fontSize: 12,
    fontWeight: 'bold',
  },
  newChatButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
});
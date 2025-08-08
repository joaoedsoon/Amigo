import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function CallsScreen({ navigation }) {
  const [calls, setCalls] = useState([
    {
      id: '1',
      name: 'João Silva',
      avatar: '👨',
      type: 'incoming',
      callType: 'voice',
      time: '14:30',
      date: 'Hoje',
      duration: '5:23',
      missed: false,
    },
    {
      id: '2',
      name: 'Maria Santos',
      avatar: '👩',
      type: 'outgoing',
      callType: 'video',
      time: '13:45',
      date: 'Hoje',
      duration: '12:45',
      missed: false,
    },
    {
      id: '3',
      name: 'Ana Costa',
      avatar: '👩‍🦱',
      type: 'incoming',
      callType: 'voice',
      time: '11:20',
      date: 'Ontem',
      duration: null,
      missed: true,
    },
    {
      id: '4',
      name: 'Pedro Lima',
      avatar: '👨‍🦲',
      type: 'outgoing',
      callType: 'video',
      time: '09:15',
      date: 'Ontem',
      duration: '3:12',
      missed: false,
    },
    {
      id: '5',
      name: 'Grupo Família',
      avatar: '👨‍👩‍👧‍👦',
      type: 'incoming',
      callType: 'voice',
      time: '18:30',
      date: '2 dias atrás',
      duration: '25:18',
      missed: false,
      isGroup: true,
    },
  ]);

  const handleCall = (contact, callType) => {
    Alert.alert(
      'Iniciando Chamada',
      `${callType === 'video' ? 'Videochamada' : 'Chamada de voz'} para ${contact.name}`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Chamar', 
          onPress: () => {
            // Simular chamada
            Alert.alert('Chamada', 'Chamada simulada - funcionalidade em desenvolvimento');
          }
        },
      ]
    );
  };

  const getCallIcon = (call) => {
    if (call.missed) {
      return { name: 'call', color: '#ff4444' };
    }
    
    if (call.type === 'incoming') {
      return { name: 'call-outline', color: '#25D366' };
    } else {
      return { name: 'call', color: '#666' };
    }
  };

  const renderCallItem = ({ item }) => {
    const callIcon = getCallIcon(item);
    
    return (
      <TouchableOpacity
        style={styles.callItem}
        onPress={() => handleCall(item, 'voice')}
      >
        <Text style={styles.avatar}>{item.avatar}</Text>
        
        <View style={styles.callInfo}>
          <View style={styles.callHeader}>
            <Text style={[styles.callName, item.missed && styles.missedCall]}>
              {item.name}
            </Text>
            <View style={styles.callTypeContainer}>
              <Ionicons 
                name={callIcon.name} 
                size={16} 
                color={callIcon.color} 
              />
              {item.callType === 'video' && (
                <Ionicons 
                  name="videocam" 
                  size={16} 
                  color={callIcon.color}
                  style={styles.videoIcon}
                />
              )}
            </View>
          </View>
          
          <View style={styles.callDetails}>
            <Text style={styles.callTime}>
              {item.date} às {item.time}
            </Text>
            {item.duration && !item.missed && (
              <Text style={styles.callDuration}>
                Duração: {item.duration}
              </Text>
            )}
            {item.missed && (
              <Text style={styles.missedText}>Chamada perdida</Text>
            )}
          </View>
        </View>

        <View style={styles.callActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleCall(item, 'voice')}
          >
            <Ionicons name="call" size={20} color="#25D366" />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleCall(item, 'video')}
          >
            <Ionicons name="videocam" size={20} color="#25D366" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="call-outline" size={80} color="#ccc" />
      <Text style={styles.emptyTitle}>Nenhuma chamada ainda</Text>
      <Text style={styles.emptyDescription}>
        Suas chamadas de voz e vídeo aparecerão aqui
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={calls}
        renderItem={renderCallItem}
        keyExtractor={(item) => item.id}
        style={styles.callsList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  callsList: {
    flex: 1,
  },
  callItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  avatar: {
    fontSize: 40,
    width: 50,
    height: 50,
    textAlign: 'center',
    lineHeight: 50,
    backgroundColor: '#f0f0f0',
    borderRadius: 25,
    marginRight: 15,
  },
  callInfo: {
    flex: 1,
  },
  callHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  callName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  missedCall: {
    color: '#ff4444',
  },
  callTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  videoIcon: {
    marginLeft: 5,
  },
  callDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  callTime: {
    fontSize: 12,
    color: '#666',
    marginRight: 10,
  },
  callDuration: {
    fontSize: 12,
    color: '#666',
  },
  missedText: {
    fontSize: 12,
    color: '#ff4444',
  },
  callActions: {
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
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});
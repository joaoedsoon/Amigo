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
import LiveSetupModal from '../components/LiveSetupModal';

export default function StatusScreen({ navigation }) {
  const [myStatus, setMyStatus] = useState([]);
  const [showLiveModal, setShowLiveModal] = useState(false);
  const [activeLives, setActiveLives] = useState([
    {
      id: 'live1',
      name: 'João Silva',
      avatar: '👨',
      viewerCount: 23,
      startTime: Date.now() - 300000, // 5 min atrás
      title: 'Passeio na praia 🏖️'
    },
    {
      id: 'live2',
      name: 'Maria Santos',
      avatar: '👩',
      viewerCount: 8,
      startTime: Date.now() - 120000, // 2 min atrás
      title: 'Cozinhando com amor ❤️'
    }
  ]);
  const [contactsStatus, setContactsStatus] = useState([
    {
      id: '1',
      name: 'João Silva',
      avatar: '👨',
      time: '2 min',
      viewed: false,
      statusCount: 3,
      lastStatus: {
        type: 'image',
        content: '📷',
        timestamp: Date.now() - 120000,
      }
    },
    {
      id: '2',
      name: 'Maria Santos',
      avatar: '👩',
      time: '15 min',
      viewed: true,
      statusCount: 1,
      lastStatus: {
        type: 'text',
        content: 'Bom dia! ☀️',
        timestamp: Date.now() - 900000,
      }
    },
    {
      id: '3',
      name: 'Ana Costa',
      avatar: '👩‍🦱',
      time: '1 h',
      viewed: false,
      statusCount: 2,
      lastStatus: {
        type: 'video',
        content: '🎥',
        timestamp: Date.now() - 3600000,
      }
    },
    {
      id: '4',
      name: 'Pedro Lima',
      avatar: '👨‍🦲',
      time: '3 h',
      viewed: true,
      statusCount: 1,
      lastStatus: {
        type: 'image',
        content: '🏖️ Na praia!',
        timestamp: Date.now() - 10800000,
      }
    },
  ]);

  const handleCreateStatus = () => {
    Alert.alert(
      'Novo Status',
      'Escolha o tipo de status:',
      [
        { 
          text: 'Foto', 
          onPress: () => navigation.navigate('CreateStatus', { type: 'image' })
        },
        { 
          text: 'Vídeo', 
          onPress: () => navigation.navigate('CreateStatus', { type: 'video' })
        },
        { 
          text: 'Texto', 
          onPress: () => navigation.navigate('CreateStatus', { type: 'text' })
        },
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  };

  const handleStartLive = () => {
    setShowLiveModal(true);
  };

  const handleLiveSetup = (liveConfig) => {
    setShowLiveModal(false);
    // Navegar para a tela de transmissão
    navigation.navigate('LiveStream', {
      title: liveConfig.title,
      description: liveConfig.description,
      type: liveConfig.type,
      groupId: liveConfig.groupId,
      allowComments: liveConfig.allowComments,
      allowReactions: liveConfig.allowReactions,
    });
  };

  const handleWatchLive = (live) => {
    navigation.navigate('LiveViewer', {
      liveId: live.id,
      hostName: live.name,
      hostAvatar: live.avatar,
      title: live.title,
    });
  };

  const handleViewStatus = (contact) => {
    // Marcar como visualizado
    setContactsStatus(prev => 
      prev.map(c => 
        c.id === contact.id ? { ...c, viewed: true } : c
      )
    );

    navigation.navigate('StatusDetail', {
      contactId: contact.id,
      contactName: contact.name,
      contactAvatar: contact.avatar,
      statusCount: contact.statusCount,
    });
  };

  const handleViewMyStatus = () => {
    if (myStatus.length === 0) {
      handleCreateStatus();
    } else {
      navigation.navigate('StatusDetail', {
        contactId: 'me',
        contactName: 'Meu Status',
        contactAvatar: '😊',
        statusCount: myStatus.length,
        isMyStatus: true,
      });
    }
  };

  const renderLiveSection = () => (
    <View style={styles.liveSection}>
      <View style={styles.liveSectionHeader}>
        <Text style={styles.liveSectionTitle}>🔴 Lives</Text>
        <TouchableOpacity
          style={styles.startLiveButton}
          onPress={handleStartLive}
        >
          <Ionicons name="videocam" size={16} color="#fff" />
          <Text style={styles.startLiveText}>Iniciar Live</Text>
        </TouchableOpacity>
      </View>
      
      {activeLives.length > 0 && (
        <FlatList
          data={activeLives}
          renderItem={renderLiveItem}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.livesList}
          contentContainerStyle={styles.livesListContainer}
        />
      )}
    </View>
  );

  const renderLiveItem = ({ item }) => {
    const duration = Math.floor((Date.now() - item.startTime) / 60000);
    
    return (
      <TouchableOpacity
        style={styles.liveItem}
        onPress={() => handleWatchLive(item)}
      >
        <View style={styles.liveAvatarContainer}>
          <Text style={styles.liveAvatar}>{item.avatar}</Text>
          <View style={styles.liveIndicator}>
            <Text style={styles.liveText}>AO VIVO</Text>
          </View>
        </View>
        
        <Text style={styles.liveName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.liveTitle} numberOfLines={2}>{item.title}</Text>
        
        <View style={styles.liveStats}>
          <Ionicons name="eye" size={12} color="#666" />
          <Text style={styles.liveViewers}>{item.viewerCount}</Text>
          <Text style={styles.liveDuration}>{duration}min</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderMyStatus = () => (
    <TouchableOpacity
      style={styles.myStatusContainer}
      onPress={handleViewMyStatus}
    >
      <View style={styles.statusAvatarContainer}>
        <Text style={styles.statusAvatar}>😊</Text>
        {myStatus.length === 0 ? (
          <View style={styles.addStatusIcon}>
            <Ionicons name="add" size={16} color="#fff" />
          </View>
        ) : (
          <View style={[
            styles.statusRing,
            { borderColor: '#25D366' }
          ]} />
        )}
      </View>
      
      <View style={styles.statusInfo}>
        <Text style={styles.statusName}>Meu Status</Text>
        <Text style={styles.statusTime}>
          {myStatus.length === 0 
            ? 'Toque para adicionar status' 
            : `${myStatus.length} status`
          }
        </Text>
      </View>

      <TouchableOpacity
        style={styles.cameraButton}
        onPress={handleCreateStatus}
      >
        <Ionicons name="camera" size={20} color="#666" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderStatusItem = ({ item }) => (
    <TouchableOpacity
      style={styles.statusItem}
      onPress={() => handleViewStatus(item)}
    >
      <View style={styles.statusAvatarContainer}>
        <Text style={styles.statusAvatar}>{item.avatar}</Text>
        <View style={[
          styles.statusRing,
          { borderColor: item.viewed ? '#ddd' : '#25D366' }
        ]} />
      </View>
      
      <View style={styles.statusInfo}>
        <Text style={styles.statusName}>{item.name}</Text>
        <Text style={styles.statusTime}>{item.time}</Text>
      </View>

      {!item.viewed && (
        <View style={styles.unviewedIndicator} />
      )}
    </TouchableOpacity>
  );

  const renderSectionHeader = () => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>Atualizações recentes</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={contactsStatus}
        renderItem={renderStatusItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={() => (
          <View>
            {renderLiveSection()}
            {renderMyStatus()}
            {contactsStatus.length > 0 && renderSectionHeader()}
          </View>
        )}
        style={styles.statusList}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
      />

      <TouchableOpacity
        style={styles.createStatusButton}
        onPress={handleCreateStatus}
      >
        <Ionicons name="camera" size={24} color="#fff" />
      </TouchableOpacity>

      <LiveSetupModal
        visible={showLiveModal}
        onClose={() => setShowLiveModal(false)}
        onStartLive={handleLiveSetup}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  myStatusContainer: {
    flexDirection: 'row',
    padding: 15,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.background,
  },
  statusItem: {
    flexDirection: 'row',
    padding: 15,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  statusAvatarContainer: {
    position: 'relative',
    marginRight: 15,
  },
  statusAvatar: {
    fontSize: 40,
    width: 50,
    height: 50,
    textAlign: 'center',
    lineHeight: 50,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 25,
  },
  statusRing: {
    position: 'absolute',
    top: -2,
    left: -2,
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
  },
  addStatusIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.background,
  },
  statusInfo: {
    flex: 1,
  },
  statusName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 2,
  },
  statusTime: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  cameraButton: {
    padding: 8,
  },
  unviewedIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  sectionHeader: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: Colors.backgroundSecondary,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
  },
  newStatusButton: {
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
  // Estilos para Lives
  liveSection: {
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: 15,
  },
  liveSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  liveSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
  },
  startLiveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF3040',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  startLiveText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  livesList: {
    paddingLeft: 15,
  },
  livesListContainer: {
    paddingRight: 15,
  },
  liveItem: {
    width: 120,
    marginRight: 12,
    alignItems: 'center',
  },
  liveAvatarContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  liveAvatar: {
    fontSize: 32,
    width: 60,
    height: 60,
    textAlign: 'center',
    lineHeight: 60,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#FF3040',
  },
  liveIndicator: {
    position: 'absolute',
    bottom: -5,
    left: '50%',
    marginLeft: -20,
    backgroundColor: '#FF3040',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  liveText: {
    color: '#fff',
    fontSize: 8,
    fontWeight: 'bold',
  },
  liveName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 2,
  },
  liveTitle: {
    fontSize: 10,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 4,
    height: 24,
  },
  liveStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveViewers: {
    fontSize: 10,
    color: '#666',
    marginLeft: 2,
    marginRight: 4,
  },
  liveDuration: {
    fontSize: 10,
    color: '#666',
  },
});
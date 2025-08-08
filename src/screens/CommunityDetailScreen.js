import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';

export default function CommunityDetailScreen({ route, navigation }) {
  const {
    communityId,
    communityName,
    communityAvatar,
    communityImage,
    communityDescription,
    memberCount: initialMemberCount,
    groupCount: initialGroupCount,
    isAdmin,
    groups: initialGroups
  } = route.params;

  const [memberCount, setMemberCount] = useState(initialMemberCount);
  const [groups, setGroups] = useState(initialGroups);
  const [showAllGroups, setShowAllGroups] = useState(false);

  const displayedGroups = showAllGroups ? groups : groups.slice(0, 3);

  const handleCreateGroup = () => {
    Alert.alert(
      'Criar Grupo',
      'Escolha o tipo de grupo:',
      [
        {
          text: 'Grupo de Discussão',
          onPress: () => {
            const newGroup = {
              id: Date.now().toString(),
              name: `Novo Grupo ${groups.length + 1}`,
              memberCount: 1,
              type: 'discussion'
            };
            setGroups(prev => [...prev, newGroup]);
            Alert.alert('Sucesso', 'Grupo criado com sucesso!');
          }
        },
        {
          text: 'Grupo de Avisos',
          onPress: () => {
            const newGroup = {
              id: Date.now().toString(),
              name: `Avisos ${groups.length + 1}`,
              memberCount: memberCount,
              type: 'announcements'
            };
            setGroups(prev => [...prev, newGroup]);
            Alert.alert('Sucesso', 'Grupo de avisos criado!');
          }
        },
        { text: 'Cancelar', style: 'cancel' }
      ]
    );
  };

  const handleViewGroup = (group) => {
    navigation.navigate('GroupChat', {
      groupId: group.id,
      groupName: group.name,
      groupAvatar: '👥',
      participants: []
    });
  };

  const handleInviteMembers = () => {
    Alert.alert(
      'Convidar Membros',
      'Como deseja convidar novos membros?',
      [
        {
          text: 'Link de Convite',
          onPress: () => {
            Alert.alert(
              'Link de Convite',
              'Link copiado para a área de transferência!\n\nhttps://meuchat.com/community/' + communityId,
              [{ text: 'OK' }]
            );
          }
        },
        {
          text: 'Convidar Contatos',
          onPress: () => {
            navigation.navigate('Contacts');
          }
        },
        { text: 'Cancelar', style: 'cancel' }
      ]
    );
  };

  const handleManageCommunity = () => {
    Alert.alert(
      'Gerenciar Comunidade',
      'O que deseja fazer?',
      [
        {
          text: 'Editar Informações',
          onPress: () => Alert.alert('Em breve', 'Funcionalidade em desenvolvimento')
        },
        {
          text: 'Gerenciar Membros',
          onPress: () => Alert.alert('Em breve', 'Funcionalidade em desenvolvimento')
        },
        {
          text: 'Configurações',
          onPress: () => Alert.alert('Em breve', 'Funcionalidade em desenvolvimento')
        },
        { text: 'Cancelar', style: 'cancel' }
      ]
    );
  };

  const handleLeaveCommunity = () => {
    Alert.alert(
      'Sair da Comunidade',
      `Tem certeza que deseja sair da comunidade "${communityName}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Saiu da comunidade', 'Você saiu da comunidade com sucesso');
            navigation.goBack();
          }
        }
      ]
    );
  };

  const renderGroupItem = ({ item }) => (
    <TouchableOpacity
      style={styles.groupItem}
      onPress={() => handleViewGroup(item)}
    >
      <View style={styles.groupIcon}>
        <Ionicons 
          name={item.type === 'announcements' ? 'megaphone' : 'chatbubbles'} 
          size={20} 
          color={Colors.primary} 
        />
      </View>
      
      <View style={styles.groupInfo}>
        <Text style={styles.groupName}>{item.name}</Text>
        <Text style={styles.groupMembers}>{item.memberCount} membros</Text>
      </View>

      <Ionicons name="chevron-forward" size={20} color="#ccc" />
    </TouchableOpacity>
  );

  const renderActionButton = (icon, title, onPress, color = Colors.primary) => (
    <TouchableOpacity style={styles.actionButton} onPress={onPress}>
      <Ionicons name={icon} size={24} color={color} />
      <Text style={[styles.actionButtonText, { color }]}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{communityName}</Text>
          <Text style={styles.headerSubtitle}>
            {memberCount} membros • {groups.length} grupos
          </Text>
        </View>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={isAdmin ? handleManageCommunity : handleLeaveCommunity}
        >
          <Ionicons name="ellipsis-vertical" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Informações da Comunidade */}
      <View style={styles.communityInfo}>
        <View style={styles.communityAvatar}>
          {communityImage ? (
            <Image source={{ uri: communityImage }} style={styles.communityImage} />
          ) : (
            <Text style={styles.communityAvatarText}>{communityAvatar}</Text>
          )}
        </View>
        
        <Text style={styles.communityName}>{communityName}</Text>
        <Text style={styles.communityDescription}>{communityDescription}</Text>
        
        {isAdmin && (
          <View style={styles.adminBadge}>
            <Ionicons name="shield-checkmark" size={16} color="#fff" />
            <Text style={styles.adminBadgeText}>Administrador</Text>
          </View>
        )}
      </View>

      {/* Botões de Ação */}
      <View style={styles.actionsSection}>
        {isAdmin && renderActionButton('add', 'Criar Grupo', handleCreateGroup)}
        {renderActionButton('person-add', 'Convidar', handleInviteMembers)}
        {!isAdmin && renderActionButton('exit', 'Sair', handleLeaveCommunity, '#ff4444')}
      </View>

      {/* Lista de Grupos */}
      <View style={styles.groupsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Grupos ({groups.length})</Text>
          {groups.length > 3 && (
            <TouchableOpacity onPress={() => setShowAllGroups(!showAllGroups)}>
              <Text style={styles.showMoreText}>
                {showAllGroups ? 'Mostrar menos' : 'Ver todos'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {groups.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="chatbubbles-outline" size={48} color="#ccc" />
            <Text style={styles.emptyStateTitle}>Nenhum grupo ainda</Text>
            <Text style={styles.emptyStateDescription}>
              {isAdmin 
                ? 'Crie o primeiro grupo para começar as conversas'
                : 'Aguarde o administrador criar grupos'
              }
            </Text>
            {isAdmin && (
              <TouchableOpacity
                style={styles.createFirstGroupButton}
                onPress={handleCreateGroup}
              >
                <Text style={styles.createFirstGroupButtonText}>Criar Primeiro Grupo</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <FlatList
            data={displayedGroups}
            renderItem={renderGroupItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        )}
      </View>

      {/* Informações Adicionais */}
      <View style={styles.infoSection}>
        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={20} color={Colors.primary} />
          <Text style={styles.infoText}>
            Esta comunidade reúne grupos relacionados em um só lugar. 
            Participe das conversas e mantenha-se conectado com todos os membros.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    backgroundColor: Colors.primary,
    paddingTop: 50,
  },
  backButton: {
    padding: 5,
  },
  headerInfo: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
  },
  menuButton: {
    padding: 5,
  },
  communityInfo: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#fff',
  },
  communityAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  communityImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  communityAvatarText: {
    fontSize: 40,
  },
  communityName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  communityDescription: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 15,
  },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  adminBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  actionsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 8,
    borderBottomColor: Colors.backgroundSecondary,
  },
  actionButton: {
    alignItems: 'center',
    flex: 1,
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 5,
  },
  groupsSection: {
    backgroundColor: '#fff',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
  },
  showMoreText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  groupItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  groupIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  groupInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 2,
  },
  groupMembers: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 15,
    marginBottom: 8,
  },
  emptyStateDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  createFirstGroupButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  createFirstGroupButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  infoSection: {
    padding: 20,
    backgroundColor: '#fff',
    marginTop: 10,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 15,
    backgroundColor: Colors.backgroundSecondary,
    borderRadius: 8,
  },
  infoText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginLeft: 10,
    flex: 1,
    lineHeight: 20,
  },
});
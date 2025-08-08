import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';

export default function CommunitiesScreen({ navigation }) {
  const [myCommunities, setMyCommunities] = useState([
    {
      id: '1',
      name: 'Família Silva',
      description: 'Nossa família unida',
      avatar: '👨‍👩‍👧‍👦',
      memberCount: 8,
      groupCount: 3,
      isAdmin: true,
      groups: [
        { id: '1', name: 'Chat Geral', memberCount: 8 },
        { id: '2', name: 'Fotos da Família', memberCount: 6 },
        { id: '3', name: 'Eventos', memberCount: 5 },
      ]
    },
    {
      id: '2',
      name: 'Trabalho - TechCorp',
      description: 'Equipe de desenvolvimento',
      avatar: '💼',
      memberCount: 25,
      groupCount: 4,
      isAdmin: false,
      groups: [
        { id: '4', name: 'Avisos Gerais', memberCount: 25 },
        { id: '5', name: 'Desenvolvimento', memberCount: 12 },
        { id: '6', name: 'Design', memberCount: 8 },
        { id: '7', name: 'Reuniões', memberCount: 15 },
      ]
    }
  ]);

  const [suggestedCommunities] = useState([
    {
      id: '3',
      name: 'Vizinhança Jardim das Flores',
      description: 'Comunidade do bairro',
      avatar: '🏘️',
      memberCount: 156,
      groupCount: 5,
    },
    {
      id: '4',
      name: 'Pais da Escola ABC',
      description: 'Pais e responsáveis',
      avatar: '🎓',
      memberCount: 89,
      groupCount: 3,
    }
  ]);

  const handleCreateCommunity = () => {
    navigation.navigate('CreateCommunity');
  };

  const handleViewCommunity = (community) => {
    navigation.navigate('CommunityDetail', {
      communityId: community.id,
      communityName: community.name,
      communityAvatar: community.avatar,
      communityDescription: community.description,
      memberCount: community.memberCount,
      groupCount: community.groupCount,
      isAdmin: community.isAdmin,
      groups: community.groups || []
    });
  };

  const handleJoinCommunity = (community) => {
    Alert.alert(
      'Entrar na Comunidade',
      `Deseja entrar na comunidade "${community.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Entrar',
          onPress: () => {
            // Adicionar à lista de comunidades do usuário
            const newCommunity = {
              ...community,
              isAdmin: false,
              groups: []
            };
            setMyCommunities(prev => [...prev, newCommunity]);
            Alert.alert('Sucesso', 'Você entrou na comunidade!');
          }
        }
      ]
    );
  };

  const renderMyCommunityItem = ({ item }) => (
    <TouchableOpacity
      style={styles.communityItem}
      onPress={() => handleViewCommunity(item)}
    >
      <View style={styles.communityAvatar}>
        <Text style={styles.communityAvatarText}>{item.avatar}</Text>
      </View>
      
      <View style={styles.communityInfo}>
        <View style={styles.communityHeader}>
          <Text style={styles.communityName}>{item.name}</Text>
          {item.isAdmin && (
            <View style={styles.adminBadge}>
              <Text style={styles.adminBadgeText}>Admin</Text>
            </View>
          )}
        </View>
        <Text style={styles.communityDescription}>{item.description}</Text>
        <Text style={styles.communityStats}>
          {item.memberCount} membros • {item.groupCount} grupos
        </Text>
      </View>

      <Ionicons name="chevron-forward" size={20} color="#ccc" />
    </TouchableOpacity>
  );

  const renderSuggestedCommunityItem = ({ item }) => (
    <TouchableOpacity
      style={styles.suggestedCommunityItem}
      onPress={() => handleJoinCommunity(item)}
    >
      <View style={styles.communityAvatar}>
        <Text style={styles.communityAvatarText}>{item.avatar}</Text>
      </View>
      
      <View style={styles.communityInfo}>
        <Text style={styles.communityName}>{item.name}</Text>
        <Text style={styles.communityDescription}>{item.description}</Text>
        <Text style={styles.communityStats}>
          {item.memberCount} membros • {item.groupCount} grupos
        </Text>
      </View>

      <TouchableOpacity
        style={styles.joinButton}
        onPress={() => handleJoinCommunity(item)}
      >
        <Text style={styles.joinButtonText}>Entrar</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderCreateCommunityCard = () => (
    <TouchableOpacity
      style={styles.createCommunityCard}
      onPress={handleCreateCommunity}
    >
      <View style={styles.createCommunityIcon}>
        <Ionicons name="add" size={24} color={Colors.primary} />
      </View>
      <View style={styles.createCommunityInfo}>
        <Text style={styles.createCommunityTitle}>Nova Comunidade</Text>
        <Text style={styles.createCommunitySubtitle}>
          Crie uma comunidade para organizar seus grupos
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#ccc" />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Seção de criação */}
      {renderCreateCommunityCard()}

      {/* Minhas Comunidades */}
      {myCommunities.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Minhas Comunidades</Text>
          <FlatList
            data={myCommunities}
            renderItem={renderMyCommunityItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        </View>
      )}

      {/* Comunidades Sugeridas */}
      {suggestedCommunities.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sugestões para Você</Text>
          <FlatList
            data={suggestedCommunities}
            renderItem={renderSuggestedCommunityItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        </View>
      )}

      {/* Informações sobre comunidades */}
      <View style={styles.infoSection}>
        <View style={styles.infoCard}>
          <Ionicons name="people" size={24} color={Colors.primary} />
          <Text style={styles.infoTitle}>O que são Comunidades?</Text>
          <Text style={styles.infoDescription}>
            Comunidades reúnem grupos relacionados em um só lugar. 
            Organize conversas por tópicos e mantenha todos conectados.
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
  createCommunityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  createCommunityIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  createCommunityInfo: {
    flex: 1,
  },
  createCommunityTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 2,
  },
  createCommunitySubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  section: {
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.textSecondary,
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: Colors.backgroundSecondary,
  },
  communityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  suggestedCommunityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  communityAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  communityAvatarText: {
    fontSize: 24,
  },
  communityInfo: {
    flex: 1,
  },
  communityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  communityName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    flex: 1,
  },
  adminBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 8,
  },
  adminBadgeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  communityDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  communityStats: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  joinButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  joinButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  infoSection: {
    padding: 15,
    marginTop: 20,
  },
  infoCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 10,
    marginBottom: 8,
  },
  infoDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
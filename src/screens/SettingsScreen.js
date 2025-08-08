import React, { useState, useContext, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';
import { UserContext } from '../context/UserContext';
import ApiService from '../services/ApiService';

export default function SettingsScreen({ navigation }) {
  const { user } = useContext(UserContext);
  const [notifications, setNotifications] = useState(true);
  const [readReceipts, setReadReceipts] = useState(true);
  const [lastSeen, setLastSeen] = useState(true);
  const [profilePhoto, setProfilePhoto] = useState(true);
  const [blockedUsersCount, setBlockedUsersCount] = useState(0);

  useEffect(() => {
    loadBlockedUsersCount();
  }, []);

  const loadBlockedUsersCount = async () => {
    try {
      if (user?.id) {
        const response = await ApiService.getBlockedUsersCount(user.id);
        setBlockedUsersCount(response.count || 0);
      }
    } catch (error) {
      console.error('Erro ao carregar contagem de usuários bloqueados:', error);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Sair',
      'Tem certeza que deseja sair do aplicativo?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Sair', 
          style: 'destructive',
          onPress: () => {
            // Navegar para tela de login
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          }
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Excluir Conta',
      'Esta ação não pode ser desfeita. Todos os seus dados serão permanentemente excluídos.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Conta Excluída', 'Sua conta foi excluída com sucesso.');
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          }
        },
      ]
    );
  };

  const SettingItem = ({ icon, title, subtitle, onPress, rightComponent, showArrow = true }) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress}>
      <View style={styles.settingLeft}>
        <Ionicons name={icon} size={24} color="#25D366" style={styles.settingIcon} />
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      <View style={styles.settingRight}>
        {rightComponent}
        {showArrow && !rightComponent && (
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        )}
      </View>
    </TouchableOpacity>
  );

  const SectionHeader = ({ title }) => (
    <Text style={styles.sectionHeader}>{title}</Text>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Perfil */}
      <SectionHeader title="PERFIL" />
      <SettingItem
        icon="person"
        title="Perfil"
        subtitle="Nome, recado, foto"
        onPress={() => navigation.navigate('Profile')}
      />

      {/* Conta */}
      <SectionHeader title="CONTA" />
      <SettingItem
        icon="key"
        title="Privacidade"
        subtitle="Última visualização, foto do perfil, recado"
        onPress={() => Alert.alert('Privacidade', 'Configurações de privacidade')}
      />
      <SettingItem
        icon="shield-checkmark"
        title="Segurança"
        subtitle="Verificação em duas etapas"
        onPress={() => Alert.alert('Segurança', 'Configurações de segurança')}
      />
      <SettingItem
        icon="people"
        title="Contatos Bloqueados"
        subtitle={`${blockedUsersCount} contatos`}
        onPress={() => navigation.navigate('BlockedUsers')}
      />

      {/* Conversas */}
      <SectionHeader title="CONVERSAS" />
      <SettingItem
        icon="chatbubbles"
        title="Backup das Conversas"
        subtitle="Último backup: nunca"
        onPress={() => Alert.alert('Backup', 'Configurações de backup')}
      />
      <SettingItem
        icon="archive"
        title="Conversas Arquivadas"
        onPress={() => Alert.alert('Arquivadas', 'Conversas arquivadas')}
      />

      {/* Notificações */}
      <SectionHeader title="NOTIFICAÇÕES" />
      <SettingItem
        icon="notifications"
        title="Notificações"
        rightComponent={
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: '#ccc', true: '#25D366' }}
          />
        }
        showArrow={false}
      />
      <SettingItem
        icon="volume-high"
        title="Sons"
        onPress={() => Alert.alert('Sons', 'Configurações de sons')}
      />

      {/* Privacidade */}
      <SectionHeader title="PRIVACIDADE" />
      <SettingItem
        icon="checkmark-done"
        title="Confirmações de Leitura"
        rightComponent={
          <Switch
            value={readReceipts}
            onValueChange={setReadReceipts}
            trackColor={{ false: '#ccc', true: '#25D366' }}
          />
        }
        showArrow={false}
      />
      <SettingItem
        icon="time"
        title="Visto por Último"
        rightComponent={
          <Switch
            value={lastSeen}
            onValueChange={setLastSeen}
            trackColor={{ false: '#ccc', true: '#25D366' }}
          />
        }
        showArrow={false}
      />
      <SettingItem
        icon="image"
        title="Foto do Perfil"
        rightComponent={
          <Switch
            value={profilePhoto}
            onValueChange={setProfilePhoto}
            trackColor={{ false: '#ccc', true: '#25D366' }}
          />
        }
        showArrow={false}
      />

      {/* Armazenamento */}
      <SectionHeader title="ARMAZENAMENTO" />
      <SettingItem
        icon="folder"
        title="Armazenamento e Dados"
        subtitle="Gerenciar uso de dados"
        onPress={() => Alert.alert('Armazenamento', 'Configurações de armazenamento')}
      />

      {/* Ajuda */}
      <SectionHeader title="AJUDA" />
      <SettingItem
        icon="help-circle"
        title="Ajuda"
        onPress={() => Alert.alert('Ajuda', 'Central de ajuda')}
      />
      <SettingItem
        icon="mail"
        title="Fale Conosco"
        onPress={() => Alert.alert('Contato', 'Entre em contato conosco')}
      />

      {/* Sobre */}
      <SectionHeader title="SOBRE" />
      <SettingItem
        icon="information-circle"
        title="Sobre"
        subtitle="Versão 1.0.0"
        onPress={() => Alert.alert('Sobre', 'MyFriend Messenger v1.0.0\n\nUm aplicativo de mensagens moderno e seguro.')}
      />

      {/* Ações da Conta */}
      <SectionHeader title="CONTA" />
      <SettingItem
        icon="log-out"
        title="Sair"
        onPress={handleLogout}
        showArrow={false}
      />
      <SettingItem
        icon="trash"
        title="Excluir Conta"
        onPress={handleDeleteAccount}
        showArrow={false}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          MyFriend Messenger v1.0.0
        </Text>
        <Text style={styles.footerSubtext}>
          Desenvolvido com ❤️
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#25D366',
    marginTop: 30,
    marginBottom: 10,
    marginHorizontal: 20,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    marginRight: 15,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    color: '#333',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  footerText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  footerSubtext: {
    fontSize: 12,
    color: '#999',
  },
});
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

export default function ProfileScreen({ navigation }) {
  const [profileImage, setProfileImage] = useState(null);
  const [userName, setUserName] = useState('Meu Nome');
  const [userStatus, setUserStatus] = useState('Disponível');
  const [userLink, setUserLink] = useState('');
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingStatus, setIsEditingStatus] = useState(false);
  const [isEditingLink, setIsEditingLink] = useState(false);

  const handleSelectProfileImage = async () => {
    Alert.alert(
      'Foto do Perfil',
      'Escolha uma opção:',
      [
        {
          text: 'Câmera',
          onPress: async () => {
            const result = await ImagePicker.launchCameraAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              allowsEditing: true,
              aspect: [1, 1],
              quality: 1,
            });
            if (!result.canceled) {
              setProfileImage(result.assets[0].uri);
            }
          }
        },
        {
          text: 'Galeria',
          onPress: async () => {
            const result = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              allowsEditing: true,
              aspect: [1, 1],
              quality: 1,
            });
            if (!result.canceled) {
              setProfileImage(result.assets[0].uri);
            }
          }
        },
        { text: 'Cancelar', style: 'cancel' }
      ]
    );
  };

  const handleSaveName = () => {
    if (userName.trim()) {
      setIsEditingName(false);
      Alert.alert('Sucesso', 'Nome atualizado com sucesso!');
    } else {
      Alert.alert('Erro', 'O nome não pode estar vazio');
    }
  };

  const handleSaveStatus = () => {
    setIsEditingStatus(false);
    Alert.alert('Sucesso', 'Status atualizado com sucesso!');
  };

  const handleSaveLink = () => {
    setIsEditingLink(false);
    Alert.alert('Sucesso', 'Link atualizado com sucesso!');
  };

  const handleOpenLink = () => {
    if (userLink.trim()) {
      let url = userLink;
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
      }
      Linking.openURL(url).catch(() => {
        Alert.alert('Erro', 'Não foi possível abrir o link');
      });
    }
  };

  const profileOptions = [
    {
      icon: 'key',
      title: 'Conta',
      subtitle: 'Privacidade, segurança, alterar número',
      onPress: () => Alert.alert('Em breve', 'Funcionalidade em desenvolvimento'),
    },
    {
      icon: 'chatbubbles',
      title: 'Conversas',
      subtitle: 'Tema, papel de parede, histórico de conversas',
      onPress: () => Alert.alert('Em breve', 'Funcionalidade em desenvolvimento'),
    },
    {
      icon: 'notifications',
      title: 'Notificações',
      subtitle: 'Sons de mensagem, grupo e chamada',
      onPress: () => Alert.alert('Em breve', 'Funcionalidade em desenvolvimento'),
    },
    {
      icon: 'cellular',
      title: 'Armazenamento e dados',
      subtitle: 'Uso da rede e download automático',
      onPress: () => Alert.alert('Em breve', 'Funcionalidade em desenvolvimento'),
    },
    {
      icon: 'help-circle',
      title: 'Ajuda',
      subtitle: 'Perguntas frequentes, contato conosco, política de privacidade',
      onPress: () => Alert.alert('Em breve', 'Funcionalidade em desenvolvimento'),
    },
    {
      icon: 'people',
      title: 'Convidar amigos',
      subtitle: 'Compartilhe o app com seus amigos',
      onPress: () => Alert.alert('Em breve', 'Funcionalidade em desenvolvimento'),
    },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Seção do perfil */}
      <View style={styles.profileSection}>
        <TouchableOpacity
          style={styles.profileImageContainer}
          onPress={handleSelectProfileImage}
        >
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={styles.profileImage} />
          ) : (
            <View style={styles.profileImagePlaceholder}>
              <Ionicons name="person" size={60} color="#666" />
            </View>
          )}
          <View style={styles.cameraIcon}>
            <Ionicons name="camera" size={20} color="#fff" />
          </View>
        </TouchableOpacity>

        {/* Nome do usuário */}
        <View style={styles.profileField}>
          <View style={styles.fieldHeader}>
            <Ionicons name="person" size={20} color="#666" />
            <Text style={styles.fieldLabel}>Nome</Text>
            <TouchableOpacity
              onPress={() => setIsEditingName(!isEditingName)}
              style={styles.editButton}
            >
              <Ionicons 
                name={isEditingName ? "checkmark" : "pencil"} 
                size={20} 
                color="#25D366" 
              />
            </TouchableOpacity>
          </View>
          {isEditingName ? (
            <View style={styles.editContainer}>
              <TextInput
                style={styles.editInput}
                value={userName}
                onChangeText={setUserName}
                placeholder="Digite seu nome"
                maxLength={25}
                autoFocus
              />
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveName}
              >
                <Text style={styles.saveButtonText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.fieldValue}>{userName}</Text>
          )}
          <Text style={styles.fieldDescription}>
            Este não é seu nome de usuário ou PIN. Este nome ficará visível para seus contatos do MeuChat.
          </Text>
        </View>

        {/* Status do usuário */}
        <View style={styles.profileField}>
          <View style={styles.fieldHeader}>
            <Ionicons name="information-circle" size={20} color="#666" />
            <Text style={styles.fieldLabel}>Recado</Text>
            <TouchableOpacity
              onPress={() => setIsEditingStatus(!isEditingStatus)}
              style={styles.editButton}
            >
              <Ionicons 
                name={isEditingStatus ? "checkmark" : "pencil"} 
                size={20} 
                color="#25D366" 
              />
            </TouchableOpacity>
          </View>
          {isEditingStatus ? (
            <View style={styles.editContainer}>
              <TextInput
                style={styles.editInput}
                value={userStatus}
                onChangeText={setUserStatus}
                placeholder="Digite seu recado"
                maxLength={139}
                multiline
                autoFocus
              />
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveStatus}
              >
                <Text style={styles.saveButtonText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.fieldValue}>{userStatus}</Text>
          )}
        </View>

        {/* Link do usuário */}
        <View style={styles.profileField}>
          <View style={styles.fieldHeader}>
            <Ionicons name="link" size={20} color="#666" />
            <Text style={styles.fieldLabel}>Link</Text>
            <TouchableOpacity
              onPress={() => setIsEditingLink(!isEditingLink)}
              style={styles.editButton}
            >
              <Ionicons 
                name={isEditingLink ? "checkmark" : "pencil"} 
                size={20} 
                color="#25D366" 
              />
            </TouchableOpacity>
          </View>
          {isEditingLink ? (
            <View style={styles.editContainer}>
              <TextInput
                style={styles.editInput}
                value={userLink}
                onChangeText={setUserLink}
                placeholder="Digite seu link (ex: instagram.com/usuario)"
                autoCapitalize="none"
                autoFocus
              />
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveLink}
              >
                <Text style={styles.saveButtonText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={handleOpenLink}>
              <Text style={[styles.fieldValue, styles.linkText]}>
                {userLink || 'Adicionar link'}
              </Text>
            </TouchableOpacity>
          )}
          <Text style={styles.fieldDescription}>
            Adicione um link para seu site, rede social ou qualquer página que queira compartilhar.
          </Text>
        </View>
      </View>

      {/* Opções de configuração */}
      <View style={styles.optionsSection}>
        {profileOptions.map((option, index) => (
          <TouchableOpacity
            key={index}
            style={styles.optionItem}
            onPress={option.onPress}
          >
            <Ionicons name={option.icon} size={24} color="#666" />
            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>{option.title}</Text>
              <Text style={styles.optionSubtitle}>{option.subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#ccc" />
          </TouchableOpacity>
        ))}
      </View>

      {/* Informações do app */}
      <View style={styles.appInfo}>
        <Text style={styles.appVersion}>MeuChat v1.0.0</Text>
        <Text style={styles.appDescription}>
          Aplicativo de mensagens seguro e rápido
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
  profileSection: {
    padding: 20,
    borderBottomWidth: 8,
    borderBottomColor: '#f0f0f0',
  },
  profileImageContainer: {
    alignSelf: 'center',
    marginBottom: 30,
    position: 'relative',
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  profileImagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: '#25D366',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileField: {
    marginBottom: 25,
  },
  fieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  fieldLabel: {
    fontSize: 16,
    color: '#666',
    marginLeft: 10,
    flex: 1,
  },
  editButton: {
    padding: 5,
  },
  fieldValue: {
    fontSize: 16,
    color: '#333',
    marginLeft: 30,
    marginBottom: 5,
  },
  linkText: {
    color: '#25D366',
    textDecorationLine: 'underline',
  },
  fieldDescription: {
    fontSize: 12,
    color: '#999',
    marginLeft: 30,
    lineHeight: 16,
  },
  editContainer: {
    marginLeft: 30,
  },
  editInput: {
    borderBottomWidth: 1,
    borderBottomColor: '#25D366',
    fontSize: 16,
    paddingVertical: 5,
    marginBottom: 10,
  },
  saveButton: {
    backgroundColor: '#25D366',
    borderRadius: 5,
    paddingVertical: 8,
    paddingHorizontal: 15,
    alignSelf: 'flex-start',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  optionsSection: {
    paddingVertical: 10,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  optionContent: {
    flex: 1,
    marginLeft: 15,
  },
  optionTitle: {
    fontSize: 16,
    color: '#333',
    marginBottom: 2,
  },
  optionSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  appInfo: {
    padding: 20,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    marginTop: 20,
  },
  appVersion: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  appDescription: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});
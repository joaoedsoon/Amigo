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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Colors from '../constants/Colors';

export default function CreateCommunityScreen({ navigation }) {
  const [communityName, setCommunityName] = useState('');
  const [communityDescription, setCommunityDescription] = useState('');
  const [communityImage, setCommunityImage] = useState(null);
  const [selectedEmoji, setSelectedEmoji] = useState('👥');
  const [isPrivate, setIsPrivate] = useState(false);

  const emojiOptions = [
    '👥', '👨‍👩‍👧‍👦', '💼', '🎓', '🏘️', '⚽', '🎵', '📚', 
    '🍕', '🎮', '💻', '🏋️', '🎨', '🌟', '❤️', '🔥'
  ];

  const handleSelectImage = async () => {
    Alert.alert(
      'Foto da Comunidade',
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
              setCommunityImage(result.assets[0].uri);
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
              setCommunityImage(result.assets[0].uri);
            }
          }
        },
        { text: 'Cancelar', style: 'cancel' }
      ]
    );
  };

  const handleCreateCommunity = () => {
    if (!communityName.trim()) {
      Alert.alert('Erro', 'Por favor, digite o nome da comunidade');
      return;
    }

    if (!communityDescription.trim()) {
      Alert.alert('Erro', 'Por favor, digite a descrição da comunidade');
      return;
    }

    Alert.alert(
      'Criar Comunidade',
      `Deseja criar a comunidade "${communityName}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Criar',
          onPress: () => {
            // Simular criação da comunidade
            Alert.alert(
              'Sucesso!',
              'Comunidade criada com sucesso!',
              [
                {
                  text: 'OK',
                  onPress: () => {
                    navigation.goBack();
                    // Navegar para a comunidade criada
                    setTimeout(() => {
                      navigation.navigate('CommunityDetail', {
                        communityId: Date.now().toString(),
                        communityName: communityName,
                        communityAvatar: communityImage ? null : selectedEmoji,
                        communityImage: communityImage,
                        communityDescription: communityDescription,
                        memberCount: 1,
                        groupCount: 0,
                        isAdmin: true,
                        groups: []
                      });
                    }, 100);
                  }
                }
              ]
            );
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nova Comunidade</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Foto da Comunidade */}
      <View style={styles.imageSection}>
        <TouchableOpacity
          style={styles.imageContainer}
          onPress={handleSelectImage}
        >
          {communityImage ? (
            <Image source={{ uri: communityImage }} style={styles.communityImage} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.emojiPlaceholder}>{selectedEmoji}</Text>
            </View>
          )}
          <View style={styles.cameraIcon}>
            <Ionicons name="camera" size={20} color="#fff" />
          </View>
        </TouchableOpacity>
        <Text style={styles.imageHint}>Toque para adicionar foto</Text>
      </View>

      {/* Seleção de Emoji */}
      {!communityImage && (
        <View style={styles.emojiSection}>
          <Text style={styles.sectionTitle}>Escolha um emoji:</Text>
          <View style={styles.emojiGrid}>
            {emojiOptions.map((emoji, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.emojiOption,
                  selectedEmoji === emoji && styles.selectedEmoji
                ]}
                onPress={() => setSelectedEmoji(emoji)}
              >
                <Text style={styles.emojiText}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Formulário */}
      <View style={styles.formSection}>
        {/* Nome da Comunidade */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Nome da Comunidade</Text>
          <TextInput
            style={styles.textInput}
            value={communityName}
            onChangeText={setCommunityName}
            placeholder="Ex: Família Silva, Trabalho TechCorp..."
            maxLength={50}
            autoFocus
          />
          <Text style={styles.charCount}>{communityName.length}/50</Text>
        </View>

        {/* Descrição */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Descrição</Text>
          <TextInput
            style={[styles.textInput, styles.textArea]}
            value={communityDescription}
            onChangeText={setCommunityDescription}
            placeholder="Descreva o propósito da sua comunidade..."
            maxLength={200}
            multiline
            numberOfLines={3}
          />
          <Text style={styles.charCount}>{communityDescription.length}/200</Text>
        </View>

        {/* Configurações de Privacidade */}
        <View style={styles.privacySection}>
          <Text style={styles.sectionTitle}>Configurações</Text>
          
          <TouchableOpacity
            style={styles.privacyOption}
            onPress={() => setIsPrivate(!isPrivate)}
          >
            <View style={styles.privacyInfo}>
              <Ionicons 
                name={isPrivate ? "lock-closed" : "globe"} 
                size={20} 
                color={Colors.textSecondary} 
              />
              <View style={styles.privacyText}>
                <Text style={styles.privacyTitle}>
                  {isPrivate ? 'Comunidade Privada' : 'Comunidade Pública'}
                </Text>
                <Text style={styles.privacyDescription}>
                  {isPrivate 
                    ? 'Apenas pessoas convidadas podem entrar'
                    : 'Qualquer pessoa pode encontrar e entrar'
                  }
                </Text>
              </View>
            </View>
            <View style={[styles.toggle, isPrivate && styles.toggleActive]}>
              <View style={[styles.toggleThumb, isPrivate && styles.toggleThumbActive]} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Informações */}
        <View style={styles.infoSection}>
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={20} color={Colors.primary} />
            <Text style={styles.infoText}>
              Você será o administrador desta comunidade e poderá adicionar grupos, 
              gerenciar membros e definir as regras.
            </Text>
          </View>
        </View>
      </View>

      {/* Botão Criar */}
      <View style={styles.buttonSection}>
        <TouchableOpacity
          style={[
            styles.createButton,
            (!communityName.trim() || !communityDescription.trim()) && styles.createButtonDisabled
          ]}
          onPress={handleCreateCommunity}
          disabled={!communityName.trim() || !communityDescription.trim()}
        >
          <Text style={styles.createButtonText}>Criar Comunidade</Text>
        </TouchableOpacity>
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
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  placeholder: {
    width: 34,
  },
  imageSection: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: '#fff',
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 10,
  },
  communityImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  imagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiPlaceholder: {
    fontSize: 48,
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: Colors.primary,
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageHint: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  emojiSection: {
    padding: 20,
    backgroundColor: '#fff',
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 15,
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  emojiOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.backgroundSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  selectedEmoji: {
    backgroundColor: Colors.primary,
  },
  emojiText: {
    fontSize: 24,
  },
  formSection: {
    marginTop: 10,
  },
  inputGroup: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 10,
  },
  textInput: {
    fontSize: 16,
    color: Colors.text,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingVertical: 10,
  },
  textArea: {
    borderBottomWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 10,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'right',
    marginTop: 5,
  },
  privacySection: {
    padding: 20,
    backgroundColor: '#fff',
    marginTop: 10,
  },
  privacyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  privacyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  privacyText: {
    marginLeft: 15,
    flex: 1,
  },
  privacyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 2,
  },
  privacyDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ddd',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleActive: {
    backgroundColor: Colors.primary,
  },
  toggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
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
  buttonSection: {
    padding: 20,
    backgroundColor: '#fff',
    marginTop: 10,
  },
  createButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
  },
  createButtonDisabled: {
    backgroundColor: '#ddd',
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
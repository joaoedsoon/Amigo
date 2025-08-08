import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import Colors, { Gradients } from '../constants/Colors';

export default function CreateStatusScreen({ route, navigation }) {
  const { type = 'text' } = route.params || {};
  const [statusText, setStatusText] = useState('');
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [backgroundColor, setBackgroundColor] = useState(Colors.primary);
  const [textColor, setTextColor] = useState(Colors.textLight);

  const backgroundColors = [
    Colors.primary, '#075E54', '#128C7E', '#34B7F1',
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
    '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'
  ];

  const handleSelectMedia = async () => {
    const mediaType = type === 'video' 
      ? ImagePicker.MediaTypeOptions.Videos 
      : ImagePicker.MediaTypeOptions.Images;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: mediaType,
      allowsEditing: true,
      aspect: [9, 16],
      quality: 1,
      videoMaxDuration: 30, // 30 segundos máximo para vídeos
    });

    if (!result.canceled) {
      setSelectedMedia(result.assets[0]);
    }
  };

  const handleTakePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: type === 'video' 
        ? ImagePicker.MediaTypeOptions.Videos 
        : ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [9, 16],
      quality: 1,
      videoMaxDuration: 30,
    });

    if (!result.canceled) {
      setSelectedMedia(result.assets[0]);
    }
  };

  const handlePublishStatus = () => {
    if (type === 'text' && !statusText.trim()) {
      Alert.alert('Erro', 'Digite um texto para o status');
      return;
    }

    if ((type === 'image' || type === 'video') && !selectedMedia) {
      Alert.alert('Erro', 'Selecione uma mídia para o status');
      return;
    }

    Alert.alert(
      'Status Publicado!',
      'Seu status foi publicado com sucesso e ficará visível por 24 horas.',
      [
        {
          text: 'OK',
          onPress: () => navigation.goBack()
        }
      ]
    );
  };

  const renderTextStatus = () => (
    <View style={styles.textStatusContainer}>
      <LinearGradient
        colors={[backgroundColor, backgroundColor + '80']}
        style={styles.textStatusPreview}
      >
        <TextInput
          style={[styles.textStatusInput, { color: textColor }]}
          value={statusText}
          onChangeText={setStatusText}
          placeholder="Digite seu status..."
          placeholderTextColor={textColor + '80'}
          multiline
          textAlign="center"
          maxLength={700}
        />
      </LinearGradient>

      <View style={styles.colorPalette}>
        <Text style={styles.colorPaletteTitle}>Cor de fundo:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {backgroundColors.map((color, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.colorOption,
                { backgroundColor: color },
                backgroundColor === color && styles.selectedColor
              ]}
              onPress={() => setBackgroundColor(color)}
            />
          ))}
        </ScrollView>
      </View>
    </View>
  );

  const renderMediaStatus = () => (
    <View style={styles.mediaStatusContainer}>
      {selectedMedia ? (
        <View style={styles.mediaPreview}>
          {type === 'image' ? (
            <Image source={{ uri: selectedMedia.uri }} style={styles.mediaImage} />
          ) : (
            <View style={styles.videoPreview}>
              <Ionicons name="play-circle" size={60} color="#fff" />
              <Text style={styles.videoText}>Vídeo selecionado</Text>
            </View>
          )}
          
          <TouchableOpacity
            style={styles.removeMediaButton}
            onPress={() => setSelectedMedia(null)}
          >
            <Ionicons name="close" size={20} color="#fff" />
          </TouchableOpacity>

          {selectedMedia && (
            <View style={styles.captionContainer}>
              <TextInput
                style={styles.captionInput}
                value={statusText}
                onChangeText={setStatusText}
                placeholder="Adicione uma legenda..."
                placeholderTextColor="#999"
                multiline
                maxLength={700}
              />
            </View>
          )}
        </View>
      ) : (
        <View style={styles.mediaSelector}>
          <TouchableOpacity
            style={styles.mediaSelectorButton}
            onPress={handleTakePhoto}
          >
            <Ionicons name="camera" size={40} color={Colors.primary} />
            <Text style={styles.mediaSelectorText}>
              {type === 'video' ? 'Gravar Vídeo' : 'Tirar Foto'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.mediaSelectorButton}
            onPress={handleSelectMedia}
          >
            <Ionicons name="images" size={40} color={Colors.primary} />
            <Text style={styles.mediaSelectorText}>
              {type === 'video' ? 'Escolher Vídeo' : 'Escolher Foto'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.textLight} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {type === 'text' ? 'Status de Texto' : 
           type === 'video' ? 'Status de Vídeo' : 'Status de Foto'}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        {type === 'text' ? renderTextStatus() : renderMediaStatus()}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.publishButton,
            {
              opacity: (type === 'text' && statusText.trim()) || 
                      ((type === 'image' || type === 'video') && selectedMedia) 
                      ? 1 : 0.5
            }
          ]}
          onPress={handlePublishStatus}
          disabled={
            (type === 'text' && !statusText.trim()) || 
            ((type === 'image' || type === 'video') && !selectedMedia)
          }
        >
          <Ionicons name="send" size={20} color={Colors.textLight} />
          <Text style={styles.publishButtonText}>Publicar Status</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundDark,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: Colors.primary,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    color: Colors.textLight,
    fontSize: 18,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 34,
  },
  content: {
    flex: 1,
  },
  textStatusContainer: {
    flex: 1,
    padding: 20,
  },
  textStatusPreview: {
    flex: 1,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    marginBottom: 20,
    minHeight: 400,
  },
  textStatusInput: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    width: '100%',
  },
  colorPalette: {
    marginTop: 20,
  },
  colorPaletteTitle: {
    color: Colors.textLight,
    fontSize: 16,
    marginBottom: 10,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedColor: {
    borderColor: Colors.textLight,
  },
  mediaStatusContainer: {
    flex: 1,
    padding: 20,
  },
  mediaPreview: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  mediaImage: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
  },
  videoPreview: {
    flex: 1,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  videoText: {
    color: Colors.textLight,
    fontSize: 16,
    marginTop: 10,
  },
  removeMediaButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captionContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 15,
  },
  captionInput: {
    color: Colors.textLight,
    fontSize: 16,
    textAlignVertical: 'top',
    maxHeight: 100,
  },
  mediaSelector: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mediaSelectorButton: {
    alignItems: 'center',
    padding: 30,
    margin: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    width: 200,
  },
  mediaSelectorText: {
    color: Colors.textLight,
    fontSize: 16,
    marginTop: 10,
  },
  footer: {
    padding: 20,
    backgroundColor: Colors.primary,
  },
  publishButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
    borderRadius: 25,
    padding: 15,
  },
  publishButtonText: {
    color: Colors.textLight,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useUser } from '../context/UserContext';
import Colors, { Gradients } from '../constants/Colors';

export default function LoginScreen({ navigation }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+55');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login, isServerConnected } = useUser();

  const handleSendCode = () => {
    if (phoneNumber.length < 10) {
      Alert.alert('Erro', 'Por favor, insira um número de telefone válido');
      return;
    }

    if (!name.trim()) {
      Alert.alert('Erro', 'Por favor, insira seu nome');
      return;
    }

    // Simular envio de código SMS
    Alert.alert(
      'Código Enviado',
      `Um código de verificação foi enviado para ${countryCode} ${phoneNumber}`,
      [
        {
          text: 'OK',
          onPress: () => navigation.navigate('Verification', { 
            phoneNumber: countryCode + phoneNumber,
            name: name.trim()
          })
        }
      ]
    );
  };

  const handleQuickLogin = async () => {
    if (phoneNumber.length < 10) {
      Alert.alert('Erro', 'Por favor, insira um número de telefone válido');
      return;
    }

    if (!name.trim()) {
      Alert.alert('Erro', 'Por favor, insira seu nome');
      return;
    }

    setIsLoading(true);

    try {
      const fullPhone = countryCode + phoneNumber;
      const result = await login(fullPhone, name.trim());

      if (result.success) {
        // Login bem-sucedido - o contexto já gerencia a navegação
        console.log('✅ Login realizado com sucesso');
      } else {
        Alert.alert('Erro', result.error || 'Erro ao fazer login');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro inesperado ao fazer login');
      console.error('Erro no login:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={Gradients.header}
      style={styles.container}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>💬</Text>
          </View>
          <Text style={styles.appName}>MeuChat</Text>
          <Text style={styles.subtitle}>Conecte-se com seus amigos</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.title}>Bem-vindo ao MyFriend</Text>
          <Text style={styles.description}>
            {isServerConnected 
              ? 'Conecte-se com seus amigos em tempo real!' 
              : '⚠️ Modo offline - funcionalidades limitadas'
            }
          </Text>

          <TextInput
            style={styles.nameInput}
            value={name}
            onChangeText={setName}
            placeholder="Digite seu nome"
            placeholderTextColor="#666"
            maxLength={50}
          />

          <View style={styles.phoneContainer}>
            <View style={styles.countryCodeContainer}>
              <TextInput
                style={styles.countryCodeInput}
                value={countryCode}
                onChangeText={setCountryCode}
                placeholder="+55"
                placeholderTextColor="#666"
                keyboardType="phone-pad"
              />
            </View>
            <TextInput
              style={styles.phoneInput}
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              placeholder="Digite seu número"
              placeholderTextColor="#666"
              keyboardType="phone-pad"
              maxLength={11}
            />
          </View>

          {isServerConnected ? (
            <>
              <TouchableOpacity 
                style={[styles.sendButton, isLoading && styles.disabledButton]} 
                onPress={handleQuickLogin}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.sendButtonText}>Entrar Agora</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity style={styles.skipButton} onPress={handleSendCode}>
                <Text style={styles.skipButtonText}>Usar Verificação SMS</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity 
              style={[styles.sendButton, isLoading && styles.disabledButton]} 
              onPress={handleQuickLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.sendButtonText}>Entrar (Modo Demo)</Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  logoText: {
    fontSize: 40,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  formContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    padding: 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
    color: Colors.primary,
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    color: Colors.textSecondary,
    marginBottom: 30,
    lineHeight: 20,
  },
  nameInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: Colors.backgroundSecondary,
    marginBottom: 20,
  },
  phoneContainer: {
    flexDirection: 'row',
    marginBottom: 30,
  },
  countryCodeContainer: {
    marginRight: 10,
  },
  countryCodeInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    width: 80,
    textAlign: 'center',
    backgroundColor: Colors.backgroundSecondary,
  },
  phoneInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: Colors.backgroundSecondary,
  },
  sendButton: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginBottom: 15,
  },
  sendButtonText: {
    color: Colors.textLight,
    fontSize: 16,
    fontWeight: 'bold',
  },
  skipButton: {
    alignItems: 'center',
    padding: 10,
  },
  skipButtonText: {
    color: Colors.primary,
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  disabledButton: {
    opacity: 0.6,
  },
});
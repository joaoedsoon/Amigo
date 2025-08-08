import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useUser } from '../context/UserContext';
import Colors, { Gradients } from '../constants/Colors';

export default function VerificationScreen({ route, navigation }) {
  const { phoneNumber, name } = route.params;
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(60);
  const [isLoading, setIsLoading] = useState(false);
  const inputRefs = useRef([]);
  
  const { login } = useUser();

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleCodeChange = (text, index) => {
    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);

    // Auto-focus próximo input
    if (text && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Verificar código automaticamente quando completo
    if (newCode.every(digit => digit !== '') && newCode.join('').length === 6) {
      handleVerifyCode(newCode.join(''));
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyCode = async (verificationCode = code.join('')) => {
    if (verificationCode.length !== 6) {
      Alert.alert('Erro', 'Por favor, digite o código completo.');
      return;
    }

    setIsLoading(true);

    try {
      // Simular verificação do código (aceitar qualquer código de 6 dígitos)
      if (verificationCode.length === 6) {
        // Fazer login após verificação bem-sucedida
        const result = await login(phoneNumber, name);

        if (result.success) {
          Alert.alert(
            'Sucesso!',
            'Número verificado com sucesso!',
            [
              {
                text: 'OK',
                onPress: () => {
                  // O contexto já gerencia a navegação
                  console.log('✅ Verificação e login realizados com sucesso');
                }
              }
            ]
          );
        } else {
          Alert.alert('Erro', result.error || 'Erro ao fazer login após verificação');
        }
      } else {
        Alert.alert('Erro', 'Código inválido. Tente novamente.');
        setCode(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro inesperado durante a verificação');
      console.error('Erro na verificação:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = () => {
    if (timer > 0) return;
    
    setTimer(60);
    Alert.alert('Código Reenviado', `Um novo código foi enviado para ${phoneNumber}`);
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
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Verificação</Text>
            <Text style={styles.subtitle}>
              Enviamos um código de 6 dígitos para
            </Text>
            <Text style={styles.phoneNumber}>{phoneNumber}</Text>
          </View>

          <View style={styles.codeContainer}>
            <Text style={styles.codeLabel}>Digite o código:</Text>
            <View style={styles.codeInputContainer}>
              {code.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => inputRefs.current[index] = ref}
                  style={styles.codeInput}
                  value={digit}
                  onChangeText={(text) => handleCodeChange(text, index)}
                  onKeyPress={(e) => handleKeyPress(e, index)}
                  keyboardType="numeric"
                  maxLength={1}
                  textAlign="center"
                  autoFocus={index === 0}
                />
              ))}
            </View>
          </View>

          <TouchableOpacity 
            style={[
              styles.verifyButton,
              { opacity: (code.every(digit => digit !== '') && !isLoading) ? 1 : 0.5 }
            ]}
            onPress={() => handleVerifyCode()}
            disabled={!code.every(digit => digit !== '') || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.verifyButtonText}>Verificar</Text>
            )}
          </TouchableOpacity>

          <View style={styles.resendContainer}>
            <Text style={styles.resendText}>
              Não recebeu o código?
            </Text>
            <TouchableOpacity 
              onPress={handleResendCode}
              disabled={timer > 0}
            >
              <Text style={[
                styles.resendButton,
                { opacity: timer > 0 ? 0.5 : 1 }
              ]}>
                {timer > 0 ? `Reenviar em ${timer}s` : 'Reenviar código'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.hint}>
            💡 Dica: Use o código 123456 para demonstração
          </Text>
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
  content: {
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
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 5,
  },
  phoneNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  codeContainer: {
    marginBottom: 30,
  },
  codeLabel: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  codeInputContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  codeInput: {
    width: 45,
    height: 50,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: 10,
    fontSize: 20,
    fontWeight: 'bold',
    backgroundColor: Colors.backgroundSecondary,
  },
  verifyButton: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginBottom: 20,
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resendContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  resendText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  resendButton: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  hint: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
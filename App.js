import React, { useState, useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';

// Importar contexto e telas
import { UserProvider, useUser } from './src/context/UserContext';
import Colors from './src/constants/Colors';
import NotificationService from './src/services/NotificationService';
import LoginScreen from './src/screens/LoginScreen';
import VerificationScreen from './src/screens/VerificationScreen';
import ChatsScreen from './src/screens/ChatsScreen';
import StatusScreen from './src/screens/StatusScreen';
import CallsScreen from './src/screens/CallsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ChatDetailScreen from './src/screens/ChatDetailScreen';
import GroupChatScreen from './src/screens/GroupChatScreen';
import CreateGroupScreen from './src/screens/CreateGroupScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import StatusDetailScreen from './src/screens/StatusDetailScreen';
import CreateStatusScreen from './src/screens/CreateStatusScreen';
import ContactsScreen from './src/screens/ContactsScreen';
import BlockedUsersScreen from './src/screens/BlockedUsersScreen';
import CommunitiesScreen from './src/screens/CommunitiesScreen';
import CreateCommunityScreen from './src/screens/CreateCommunityScreen';
import CommunityDetailScreen from './src/screens/CommunityDetailScreen';
import VideoCallScreen from './src/screens/VideoCallScreen';
import LiveStreamScreen from './src/screens/LiveStreamScreen';
import LiveViewerScreen from './src/screens/LiveViewerScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Navegação principal com abas
function MainTabNavigator() {
  return (
    <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;

            if (route.name === 'Chats') {
              iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
            } else if (route.name === 'Status') {
              iconName = focused ? 'radio-button-on' : 'radio-button-off';
            } else if (route.name === 'Communities') {
              iconName = focused ? 'people-circle' : 'people-circle-outline';
            } else if (route.name === 'Calls') {
              iconName = focused ? 'call' : 'call-outline';
            } else if (route.name === 'Contacts') {
              iconName = focused ? 'people' : 'people-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.textSecondary,
          headerStyle: {
            backgroundColor: Colors.primary,
          },
          headerTintColor: Colors.textLight,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        })}
      >
      <Tab.Screen name="Conversas" component={ChatsScreen} />
      <Tab.Screen name="Status" component={StatusScreen} />
      <Tab.Screen name="Comunidades" component={CommunitiesScreen} />
      <Tab.Screen name="Chamadas" component={CallsScreen} />
      <Tab.Screen name="Configurações" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

// Componente de loading
function LoadingScreen() {
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#25D366" />
      <Text style={styles.loadingText}>Carregando...</Text>
    </View>
  );
}

// Navegador principal da aplicação
function AppNavigator() {
  const { isAuthenticated, isLoading } = useUser();
  const navigationRef = useRef();

  useEffect(() => {
    // Inicializar notificações quando o app carrega
    const initializeNotifications = async () => {
      try {
        await NotificationService.initialize();
        
        // Configurar referência de navegação para notificações
        if (navigationRef.current) {
          NotificationService.setNavigationRef(navigationRef.current);
        }
        
        console.log('🔔 Sistema de notificações inicializado');
      } catch (error) {
        console.error('❌ Erro ao inicializar notificações:', error);
      }
    };

    if (isAuthenticated) {
      initializeNotifications();
    }

    // Cleanup quando o componente é desmontado
    return () => {
      NotificationService.cleanup();
    };
  }, [isAuthenticated]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <StatusBar style="light" backgroundColor={Colors.primary} />
        <Stack.Navigator
          screenOptions={{
            headerStyle: {
              backgroundColor: Colors.primary,
            },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        {!isAuthenticated ? (
          <>
            <Stack.Screen 
              name="Login" 
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="Verification" 
              component={VerificationScreen}
              options={{ title: 'Verificação' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen 
              name="Main" 
              component={MainTabNavigator}
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="ChatDetail" 
              component={ChatDetailScreen}
              options={({ route }) => ({ title: route.params?.contactName || 'Chat' })}
            />
            <Stack.Screen 
              name="GroupChat" 
              component={GroupChatScreen}
              options={({ route }) => ({ title: route.params?.groupName || 'Grupo' })}
            />
            <Stack.Screen 
              name="CreateGroup" 
              component={CreateGroupScreen}
              options={{ title: 'Novo Grupo' }}
            />
            <Stack.Screen 
              name="Profile" 
              component={ProfileScreen}
              options={{ title: 'Perfil' }}
            />
            <Stack.Screen 
              name="StatusDetail" 
              component={StatusDetailScreen}
              options={{ title: 'Status' }}
            />
            <Stack.Screen 
              name="CreateStatus" 
              component={CreateStatusScreen}
              options={{ title: 'Criar Status' }}
            />
            <Stack.Screen 
              name="Contacts" 
              component={ContactsScreen}
              options={{ title: 'Contatos' }}
            />
            <Stack.Screen 
              name="BlockedUsers" 
              component={BlockedUsersScreen}
              options={{ title: 'Contatos Bloqueados' }}
            />
            <Stack.Screen 
              name="CreateCommunity" 
              component={CreateCommunityScreen}
              options={{ title: 'Nova Comunidade' }}
            />
            <Stack.Screen 
              name="CommunityDetail" 
              component={CommunityDetailScreen}
              options={({ route }) => ({ title: route.params?.communityName || 'Comunidade' })}
            />
            <Stack.Screen 
              name="VideoCall" 
              component={VideoCallScreen}
              options={{ 
                headerShown: false,
                gestureEnabled: false,
              }}
            />
            <Stack.Screen 
              name="LiveStream" 
              component={LiveStreamScreen}
              options={{ 
                headerShown: false,
                gestureEnabled: false,
              }}
            />
            <Stack.Screen 
              name="LiveViewer" 
              component={LiveViewerScreen}
              options={{ 
                headerShown: false,
                gestureEnabled: false,
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <UserProvider>
      <AppNavigator />
    </UserProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.backgroundSecondary,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: Colors.textSecondary,
  },
});
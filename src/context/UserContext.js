import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ApiService from '../services/ApiService';
import SocketService from '../services/SocketService';

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser deve ser usado dentro de um UserProvider');
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isServerConnected, setIsServerConnected] = useState(false);

  // Verificar se há usuário salvo no AsyncStorage
  useEffect(() => {
    checkStoredUser();
    checkServerConnection();
  }, []);

  const checkStoredUser = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        setIsAuthenticated(true);
        
        // Conectar ao WebSocket se o servidor estiver disponível
        if (await ApiService.checkServerConnection()) {
          SocketService.connect(userData);
          setIsServerConnected(true);
        }
      }
    } catch (error) {
      console.error('Erro ao verificar usuário armazenado:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkServerConnection = async () => {
    const connected = await ApiService.checkServerConnection();
    setIsServerConnected(connected);
    
    if (!connected) {
      console.log('⚠️ Servidor não disponível - funcionando em modo offline');
    }
  };

  const login = async (phone, name, avatar = null) => {
    try {
      setIsLoading(true);

      let userData;

      if (isServerConnected) {
        // Login com backend
        const response = await ApiService.login(phone, name, avatar);
        userData = response.user;
        
        // Conectar ao WebSocket
        SocketService.connect(userData);
      } else {
        // Login offline (modo demo)
        userData = {
          id: Date.now().toString(),
          phone,
          name,
          avatar,
          status: 'Disponível',
          isOnline: true
        };
      }

      // Salvar usuário no AsyncStorage
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      setIsAuthenticated(true);
      
      return { success: true, user: userData };
    } catch (error) {
      console.error('Erro no login:', error);
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      
      // Desconectar do WebSocket
      SocketService.disconnect();
      
      // Remover usuário do AsyncStorage
      await AsyncStorage.removeItem('user');
      
      // Limpar cache da API
      ApiService.clearCache();
      
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Erro no logout:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = async (updates) => {
    try {
      const updatedUser = { ...user, ...updates };
      
      // Atualizar no AsyncStorage
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      
      setUser(updatedUser);
      
      return { success: true, user: updatedUser };
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error);
      return { success: false, error: error.message };
    }
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    isServerConnected,
    login,
    logout,
    updateUser,
    checkServerConnection,
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};
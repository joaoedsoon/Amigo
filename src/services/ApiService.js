// Serviço para comunicação com a API do backend
const API_BASE_URL = 'http://localhost:3000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      console.log(`🌐 API Request: ${options.method || 'GET'} ${url}`);
      
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Erro HTTP: ${response.status}`);
      }

      console.log(`✅ API Response: ${endpoint}`, data);
      return data;
    } catch (error) {
      console.error(`❌ API Error ${endpoint}:`, error);
      throw error;
    }
  }

  // ==================== AUTENTICAÇÃO ====================

  async login(phone, name, avatar = null) {
    try {
      const response = await this.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ phone, name, avatar }),
      });
      return response;
    } catch (error) {
      console.error('Erro no login:', error);
      throw error;
    }
  }

  // ==================== USUÁRIOS ====================

  async getUserByPhone(phone) {
    try {
      return await this.request(`/users/phone/${phone}`);
    } catch (error) {
      if (error.message.includes('404')) {
        return { user: null };
      }
      throw error;
    }
  }

  async getAllUsers() {
    try {
      return await this.request('/users');
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      return { users: [] };
    }
  }

  // ==================== CONVERSAS ====================

  async getUserConversations(userId) {
    try {
      return await this.request(`/conversations/${userId}`);
    } catch (error) {
      console.error('Erro ao buscar conversas:', error);
      return { conversations: [] };
    }
  }

  async createIndividualConversation(user1Id, user2Id) {
    try {
      return await this.request('/conversations/individual', {
        method: 'POST',
        body: JSON.stringify({ user1Id, user2Id }),
      });
    } catch (error) {
      console.error('Erro ao criar conversa individual:', error);
      throw error;
    }
  }

  async createGroup(name, description, createdBy, participantIds) {
    try {
      return await this.request('/conversations/group', {
        method: 'POST',
        body: JSON.stringify({ name, description, createdBy, participantIds }),
      });
    } catch (error) {
      console.error('Erro ao criar grupo:', error);
      throw error;
    }
  }

  async deleteGroup(groupId, adminId) {
    try {
      return await this.request(`/groups/${groupId}`, {
        method: 'DELETE',
        body: JSON.stringify({ adminId }),
      });
    } catch (error) {
      console.error('Erro ao excluir grupo:', error);
      throw error;
    }
  }

  async leaveGroup(groupId, userId) {
    try {
      return await this.request(`/groups/${groupId}/leave`, {
        method: 'POST',
        body: JSON.stringify({ userId }),
      });
    } catch (error) {
      console.error('Erro ao sair do grupo:', error);
      throw error;
    }
  }

  // ==================== MENSAGENS ====================

  async getConversationMessages(conversationId, limit = 50, offset = 0) {
    try {
      return await this.request(`/messages/${conversationId}?limit=${limit}&offset=${offset}`);
    } catch (error) {
      console.error('Erro ao buscar mensagens:', error);
      return { messages: [] };
    }
  }

  async sendMessage(conversationId, senderId, content, type = 'text', fileUrl = null) {
    try {
      return await this.request('/messages', {
        method: 'POST',
        body: JSON.stringify({ conversationId, senderId, content, type, fileUrl }),
      });
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      throw error;
    }
  }

  async deleteMessage(messageId, userId, forEveryone = false) {
    try {
      return await this.request(`/messages/${messageId}`, {
        method: 'DELETE',
        body: JSON.stringify({ userId, forEveryone }),
      });
    } catch (error) {
      console.error('Erro ao deletar mensagem:', error);
      throw error;
    }
  }

  // ==================== BLOQUEIOS ====================

  async blockUser(blockerId, blockedId) {
    try {
      return await this.request('/block/user', {
        method: 'POST',
        body: JSON.stringify({ blockerId, blockedId }),
      });
    } catch (error) {
      console.error('Erro ao bloquear usuário:', error);
      throw error;
    }
  }

  async unblockUser(blockerId, blockedId) {
    try {
      return await this.request('/block/user', {
        method: 'DELETE',
        body: JSON.stringify({ blockerId, blockedId }),
      });
    } catch (error) {
      console.error('Erro ao desbloquear usuário:', error);
      throw error;
    }
  }

  async isUserBlocked(blockerId, blockedId) {
    try {
      return await this.request(`/block/check/${blockerId}/${blockedId}`);
    } catch (error) {
      console.error('Erro ao verificar bloqueio:', error);
      return { isBlocked: false };
    }
  }

  async getBlockedUsers(userId) {
    try {
      return await this.request(`/block/list/${userId}`);
    } catch (error) {
      console.error('Erro ao buscar usuários bloqueados:', error);
      return { blockedUsers: [] };
    }
  }

  async getBlockedUsersCount(userId) {
    try {
      return await this.request(`/block/count/${userId}`);
    } catch (error) {
      console.error('Erro ao contar usuários bloqueados:', error);
      return { count: 0 };
    }
  }

  // ==================== COMUNIDADES ====================

  async createCommunity(name, description, avatar, emoji, isPrivate, createdBy) {
    try {
      return await this.request('/communities', {
        method: 'POST',
        body: JSON.stringify({ name, description, avatar, emoji, isPrivate, createdBy }),
      });
    } catch (error) {
      console.error('Erro ao criar comunidade:', error);
      throw error;
    }
  }

  async getUserCommunities(userId) {
    try {
      return await this.request(`/communities/user/${userId}`);
    } catch (error) {
      console.error('Erro ao buscar comunidades do usuário:', error);
      return { communities: [] };
    }
  }

  async getSuggestedCommunities(userId) {
    try {
      return await this.request(`/communities/suggested/${userId}`);
    } catch (error) {
      console.error('Erro ao buscar comunidades sugeridas:', error);
      return { communities: [] };
    }
  }

  async getCommunityById(communityId, userId = null) {
    try {
      const queryParam = userId ? `?userId=${userId}` : '';
      return await this.request(`/communities/${communityId}${queryParam}`);
    } catch (error) {
      console.error('Erro ao buscar detalhes da comunidade:', error);
      throw error;
    }
  }

  async joinCommunity(communityId, userId) {
    try {
      return await this.request(`/communities/${communityId}/join`, {
        method: 'POST',
        body: JSON.stringify({ userId }),
      });
    } catch (error) {
      console.error('Erro ao entrar na comunidade:', error);
      throw error;
    }
  }

  async leaveCommunity(communityId, userId) {
    try {
      return await this.request(`/communities/${communityId}/leave`, {
        method: 'POST',
        body: JSON.stringify({ userId }),
      });
    } catch (error) {
      console.error('Erro ao sair da comunidade:', error);
      throw error;
    }
  }

  async getCommunityGroups(communityId) {
    try {
      return await this.request(`/communities/${communityId}/groups`);
    } catch (error) {
      console.error('Erro ao buscar grupos da comunidade:', error);
      return { groups: [] };
    }
  }

  // ==================== UTILITÁRIOS ====================

  async checkServerConnection() {
    try {
      const response = await fetch(`${this.baseURL.replace('/api', '')}/`);
      return response.ok;
    } catch (error) {
      console.error('Servidor não está disponível:', error);
      return false;
    }
  }

  // ==================== CACHE LOCAL ====================

  // Cache simples para melhorar performance
  cache = new Map();

  getCached(key) {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < 60000) { // Cache por 1 minuto
      return cached.data;
    }
    return null;
  }

  setCache(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  clearCache() {
    this.cache.clear();
  }
}

export default new ApiService();
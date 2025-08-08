// API client para comunicação com o backend
const API_BASE_URL = 'http://localhost:3000/api';

class ApiClient {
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
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro na requisição');
      }

      return data;
    } catch (error) {
      console.error(`Erro na API ${endpoint}:`, error);
      throw error;
    }
  }

  // ==================== AUTENTICAÇÃO ====================

  async login(phone, name, avatar = null) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, name, avatar }),
    });
  }

  // ==================== USUÁRIOS ====================

  async getUserByPhone(phone) {
    return this.request(`/users/phone/${phone}`);
  }

  async getAllUsers() {
    return this.request('/users');
  }

  // ==================== CONVERSAS ====================

  async getUserConversations(userId) {
    return this.request(`/conversations/${userId}`);
  }

  async createIndividualConversation(user1Id, user2Id) {
    return this.request('/conversations/individual', {
      method: 'POST',
      body: JSON.stringify({ user1Id, user2Id }),
    });
  }

  async createGroup(name, description, createdBy, participantIds) {
    return this.request('/conversations/group', {
      method: 'POST',
      body: JSON.stringify({ name, description, createdBy, participantIds }),
    });
  }

  // ==================== MENSAGENS ====================

  async getConversationMessages(conversationId, limit = 50, offset = 0) {
    return this.request(`/messages/${conversationId}?limit=${limit}&offset=${offset}`);
  }

  async sendMessage(conversationId, senderId, content, type = 'text', fileUrl = null) {
    return this.request('/messages', {
      method: 'POST',
      body: JSON.stringify({ conversationId, senderId, content, type, fileUrl }),
    });
  }

  async deleteMessage(messageId, userId, forEveryone = false) {
    return this.request(`/messages/${messageId}`, {
      method: 'DELETE',
      body: JSON.stringify({ userId, forEveryone }),
    });
  }

  // ==================== BLOQUEIOS ====================

  async blockUser(blockerId, blockedId) {
    return this.request('/block/user', {
      method: 'POST',
      body: JSON.stringify({ blockerId, blockedId }),
    });
  }

  async unblockUser(blockerId, blockedId) {
    return this.request('/block/user', {
      method: 'DELETE',
      body: JSON.stringify({ blockerId, blockedId }),
    });
  }

  async isUserBlocked(blockerId, blockedId) {
    return this.request(`/block/check/${blockerId}/${blockedId}`);
  }

  async getBlockedUsers(userId) {
    return this.request(`/block/list/${userId}`);
  }

  async getBlockedUsersCount(userId) {
    return this.request(`/block/count/${userId}`);
  }

  // ==================== COMUNIDADES ====================

  async createCommunity(name, description, avatar, emoji, isPrivate, createdBy) {
    return this.request('/communities', {
      method: 'POST',
      body: JSON.stringify({ name, description, avatar, emoji, isPrivate, createdBy }),
    });
  }

  async getUserCommunities(userId) {
    return this.request(`/communities/user/${userId}`);
  }

  async getSuggestedCommunities(userId) {
    return this.request(`/communities/suggested/${userId}`);
  }

  async getCommunityById(communityId, userId = null) {
    const queryParam = userId ? `?userId=${userId}` : '';
    return this.request(`/communities/${communityId}${queryParam}`);
  }

  async joinCommunity(communityId, userId) {
    return this.request(`/communities/${communityId}/join`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  }

  async leaveCommunity(communityId, userId) {
    return this.request(`/communities/${communityId}/leave`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  }

  async getCommunityGroups(communityId) {
    return this.request(`/communities/${communityId}/groups`);
  }
}

export default new ApiClient();
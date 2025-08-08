const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');

const { initDatabase, userQueries, conversationQueries, messageQueries, blockQueries, communityQueries } = require('./database');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Armazenar usuários conectados
const connectedUsers = new Map();

// Inicializar banco de dados
initDatabase().then(() => {
  console.log('🗄️ Banco de dados pronto!');
}).catch(err => {
  console.error('❌ Erro ao inicializar banco:', err);
});

// ==================== ROTAS DA API ====================

// Rota de login/registro
app.post('/api/auth/login', async (req, res) => {
  try {
    const { phone, name, avatar } = req.body;
    
    if (!phone || !name) {
      return res.status(400).json({ error: 'Telefone e nome são obrigatórios' });
    }

    const user = await userQueries.createOrUpdateUser(phone, name, avatar);
    
    res.json({
      success: true,
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        avatar: user.avatar,
        status: user.status
      }
    });
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Buscar usuário por telefone
app.get('/api/users/phone/:phone', async (req, res) => {
  try {
    const user = await userQueries.findByPhone(req.params.phone);
    if (user) {
      res.json({ user });
    } else {
      res.status(404).json({ error: 'Usuário não encontrado' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Listar todos os usuários (contatos)
app.get('/api/users', async (req, res) => {
  try {
    const users = await userQueries.getAllUsers();
    res.json({ users });
  } catch (error) {
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Buscar conversas do usuário
app.get('/api/conversations/:userId', async (req, res) => {
  try {
    const conversations = await conversationQueries.getUserConversations(req.params.userId);
    res.json({ conversations });
  } catch (error) {
    console.error('Erro ao buscar conversas:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Criar conversa individual
app.post('/api/conversations/individual', async (req, res) => {
  try {
    const { user1Id, user2Id } = req.body;
    const conversation = await conversationQueries.createIndividualConversation(user1Id, user2Id);
    res.json({ conversation });
  } catch (error) {
    console.error('Erro ao criar conversa:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Criar grupo
app.post('/api/conversations/group', async (req, res) => {
  try {
    const { name, description, createdBy, participantIds, groupRules } = req.body;
    
    // Definir regras padrão se não fornecidas
    const defaultRules = {
      onlyAdminCanAddMembers: true,
      onlyAdminCanStartLive: true,
      onlyAdminCanManageGroup: true,
      ...groupRules
    };
    
    const conversation = await conversationQueries.createGroup(
      name, 
      description, 
      createdBy, 
      participantIds,
      defaultRules
    );
    
    res.json({ conversation });
  } catch (error) {
    console.error('Erro ao criar grupo:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Adicionar membros ao grupo (apenas administrador)
app.post('/api/groups/:groupId/members', async (req, res) => {
  try {
    const { groupId } = req.params;
    const { userId, newMemberIds } = req.body;
    
    // Verificar se o usuário é administrador do grupo
    const group = await conversationQueries.getGroupById(groupId);
    if (!group) {
      return res.status(404).json({ error: 'Grupo não encontrado' });
    }
    
    const isAdmin = group.created_by === userId || group.admin_id === userId;
    if (!isAdmin && group.group_rules?.onlyAdminCanAddMembers) {
      return res.status(403).json({ error: 'Apenas o administrador pode adicionar membros' });
    }
    
    // Adicionar novos membros
    await conversationQueries.addGroupMembers(groupId, newMemberIds);
    
    // Emitir evento para todos os participantes
    io.to(`conversation_${groupId}`).emit('group_members_added', {
      groupId,
      newMembers: newMemberIds,
      addedBy: userId
    });
    
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao adicionar membros:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Remover membro do grupo (apenas administrador)
app.delete('/api/groups/:groupId/members/:memberId', async (req, res) => {
  try {
    const { groupId, memberId } = req.params;
    const { userId } = req.body;
    
    // Verificar se o usuário é administrador do grupo
    const group = await conversationQueries.getGroupById(groupId);
    if (!group) {
      return res.status(404).json({ error: 'Grupo não encontrado' });
    }
    
    const isAdmin = group.created_by === userId || group.admin_id === userId;
    if (!isAdmin && group.group_rules?.onlyAdminCanManageGroup) {
      return res.status(403).json({ error: 'Apenas o administrador pode remover membros' });
    }
    
    // Não permitir que o administrador se remova
    if (memberId === group.created_by || memberId === group.admin_id) {
      return res.status(400).json({ error: 'O administrador não pode ser removido do grupo' });
    }
    
    await conversationQueries.removeGroupMember(groupId, memberId);
    
    // Emitir evento para todos os participantes
    io.to(`conversation_${groupId}`).emit('group_member_removed', {
      groupId,
      removedMember: memberId,
      removedBy: userId
    });
    
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao remover membro:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Atualizar configurações do grupo (apenas administrador)
app.put('/api/groups/:groupId/settings', async (req, res) => {
  try {
    const { groupId } = req.params;
    const { userId, name, description, groupRules } = req.body;
    
    // Verificar se o usuário é administrador do grupo
    const group = await conversationQueries.getGroupById(groupId);
    if (!group) {
      return res.status(404).json({ error: 'Grupo não encontrado' });
    }
    
    const isAdmin = group.created_by === userId || group.admin_id === userId;
    if (!isAdmin && group.group_rules?.onlyAdminCanManageGroup) {
      return res.status(403).json({ error: 'Apenas o administrador pode alterar configurações' });
    }
    
    await conversationQueries.updateGroupSettings(groupId, { name, description, groupRules });
    
    // Emitir evento para todos os participantes
    io.to(`conversation_${groupId}`).emit('group_settings_updated', {
      groupId,
      updatedBy: userId,
      changes: { name, description, groupRules }
    });
    
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao atualizar configurações:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Sair do grupo (qualquer membro pode sair)
app.post('/api/groups/:groupId/leave', async (req, res) => {
  try {
    const { groupId } = req.params;
    const { userId } = req.body;
    
    // Verificar se o grupo existe
    const group = await conversationQueries.getGroupById(groupId);
    if (!group) {
      return res.status(404).json({ error: 'Grupo não encontrado' });
    }
    
    // Verificar se o usuário é o administrador
    const isAdmin = group.created_by === userId || group.admin_id === userId;
    if (isAdmin) {
      return res.status(400).json({ 
        error: 'O administrador não pode sair do grupo. Para sair, transfira a administração ou exclua o grupo.' 
      });
    }
    
    // Verificar se o usuário é membro do grupo
    const isMember = await conversationQueries.isGroupMember(groupId, userId);
    if (!isMember) {
      return res.status(400).json({ error: 'Você não é membro deste grupo' });
    }
    
    // Remover o usuário do grupo
    await conversationQueries.removeGroupMember(groupId, userId);
    
    // Emitir evento para todos os participantes
    io.to(`conversation_${groupId}`).emit('member_left_group', {
      groupId,
      leftMember: userId,
      timestamp: new Date()
    });
    
    res.json({ 
      success: true, 
      message: 'Você saiu do grupo com sucesso' 
    });
  } catch (error) {
    console.error('Erro ao sair do grupo:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Excluir grupo completo (apenas administrador)
app.delete('/api/groups/:groupId', async (req, res) => {
  try {
    const { groupId } = req.params;
    const { userId } = req.body;
    
    // Verificar se o usuário é administrador do grupo
    const group = await conversationQueries.getGroupById(groupId);
    if (!group) {
      return res.status(404).json({ error: 'Grupo não encontrado' });
    }
    
    const isAdmin = group.created_by === userId || group.admin_id === userId;
    if (!isAdmin) {
      return res.status(403).json({ error: 'Apenas o administrador pode excluir o grupo' });
    }
    
    // Notificar todos os participantes antes de excluir
    io.to(`conversation_${groupId}`).emit('group_deleted', {
      groupId,
      groupName: group.name,
      deletedBy: userId,
      timestamp: new Date()
    });
    
    // Excluir grupo e todas as mensagens relacionadas
    await conversationQueries.deleteGroup(groupId);
    
    res.json({ 
      success: true, 
      message: 'Grupo excluído com sucesso' 
    });
  } catch (error) {
    console.error('Erro ao excluir grupo:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Buscar mensagens da conversa
app.get('/api/messages/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { limit = 50, offset = 0 } = req.query;
    
    const messages = await messageQueries.getConversationMessages(
      conversationId, 
      parseInt(limit), 
      parseInt(offset)
    );
    
    res.json({ messages });
  } catch (error) {
    console.error('Erro ao buscar mensagens:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Enviar mensagem
app.post('/api/messages', async (req, res) => {
  try {
    const { conversationId, senderId, content, type = 'text', fileUrl } = req.body;
    
    const message = await messageQueries.createMessage(conversationId, senderId, content, type, fileUrl);
    
    // Emitir mensagem via WebSocket para todos os participantes
    io.to(`conversation_${conversationId}`).emit('new_message', {
      message,
      conversationId
    });
    
    res.json({ message });
  } catch (error) {
    console.error('Erro ao enviar mensagem:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Deletar mensagem
app.delete('/api/messages/:messageId', async (req, res) => {
  try {
    const { messageId } = req.params;
    const { userId, forEveryone = false } = req.body;
    
    await messageQueries.deleteMessage(messageId, userId, forEveryone);
    
    // Emitir evento de mensagem deletada
    io.emit('message_deleted', {
      messageId,
      forEveryone
    });
    
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar mensagem:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// ==================== ROTAS DE BLOQUEIO ====================

// Bloquear usuário
app.post('/api/block/user', async (req, res) => {
  try {
    const { blockerId, blockedId } = req.body;
    
    if (!blockerId || !blockedId) {
      return res.status(400).json({ error: 'IDs do bloqueador e bloqueado são obrigatórios' });
    }

    if (blockerId === blockedId) {
      return res.status(400).json({ error: 'Não é possível bloquear a si mesmo' });
    }

    const result = await blockQueries.blockUser(blockerId, blockedId);
    
    // Emitir evento de bloqueio via WebSocket
    io.emit('user_blocked', {
      blockerId,
      blockedId
    });
    
    res.json(result);
  } catch (error) {
    console.error('Erro ao bloquear usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Desbloquear usuário
app.delete('/api/block/user', async (req, res) => {
  try {
    const { blockerId, blockedId } = req.body;
    
    if (!blockerId || !blockedId) {
      return res.status(400).json({ error: 'IDs do bloqueador e bloqueado são obrigatórios' });
    }

    const result = await blockQueries.unblockUser(blockerId, blockedId);
    
    // Emitir evento de desbloqueio via WebSocket
    io.emit('user_unblocked', {
      blockerId,
      blockedId
    });
    
    res.json(result);
  } catch (error) {
    console.error('Erro ao desbloquear usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Verificar se usuário está bloqueado
app.get('/api/block/check/:blockerId/:blockedId', async (req, res) => {
  try {
    const { blockerId, blockedId } = req.params;
    const isBlocked = await blockQueries.isUserBlocked(blockerId, blockedId);
    
    res.json({ isBlocked });
  } catch (error) {
    console.error('Erro ao verificar bloqueio:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Listar usuários bloqueados
app.get('/api/block/list/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const blockedUsers = await blockQueries.getBlockedUsers(userId);
    
    res.json({ blockedUsers });
  } catch (error) {
    console.error('Erro ao listar usuários bloqueados:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Contar usuários bloqueados
app.get('/api/block/count/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const count = await blockQueries.getBlockedUsersCount(userId);
    
    res.json({ count });
  } catch (error) {
    console.error('Erro ao contar usuários bloqueados:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// ==================== ROTAS DE COMUNIDADES ====================

// Criar comunidade
app.post('/api/communities', async (req, res) => {
  try {
    const { name, description, avatar, emoji, isPrivate, createdBy } = req.body;
    
    if (!name || !createdBy) {
      return res.status(400).json({ error: 'Nome e criador são obrigatórios' });
    }

    const community = await communityQueries.createCommunity(name, description, avatar, emoji, isPrivate, createdBy);
    
    // Emitir evento de nova comunidade via WebSocket
    io.emit('community_created', {
      community,
      createdBy
    });
    
    res.json({ community });
  } catch (error) {
    console.error('Erro ao criar comunidade:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Buscar comunidades do usuário
app.get('/api/communities/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const communities = await communityQueries.getUserCommunities(userId);
    
    res.json({ communities });
  } catch (error) {
    console.error('Erro ao buscar comunidades do usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Buscar comunidades sugeridas
app.get('/api/communities/suggested/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const communities = await communityQueries.getSuggestedCommunities(userId);
    
    res.json({ communities });
  } catch (error) {
    console.error('Erro ao buscar comunidades sugeridas:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Buscar detalhes da comunidade
app.get('/api/communities/:communityId', async (req, res) => {
  try {
    const { communityId } = req.params;
    const { userId } = req.query;
    
    const community = await communityQueries.getCommunityById(communityId, userId);
    
    if (!community) {
      return res.status(404).json({ error: 'Comunidade não encontrada' });
    }
    
    res.json({ community });
  } catch (error) {
    console.error('Erro ao buscar detalhes da comunidade:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Entrar na comunidade
app.post('/api/communities/:communityId/join', async (req, res) => {
  try {
    const { communityId } = req.params;
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'ID do usuário é obrigatório' });
    }

    const result = await communityQueries.joinCommunity(communityId, userId);
    
    // Emitir evento de novo membro via WebSocket
    io.emit('community_member_joined', {
      communityId,
      userId
    });
    
    res.json(result);
  } catch (error) {
    console.error('Erro ao entrar na comunidade:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Sair da comunidade
app.post('/api/communities/:communityId/leave', async (req, res) => {
  try {
    const { communityId } = req.params;
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'ID do usuário é obrigatório' });
    }

    const result = await communityQueries.leaveCommunity(communityId, userId);
    
    // Emitir evento de membro saindo via WebSocket
    io.emit('community_member_left', {
      communityId,
      userId
    });
    
    res.json(result);
  } catch (error) {
    console.error('Erro ao sair da comunidade:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Buscar grupos da comunidade
app.get('/api/communities/:communityId/groups', async (req, res) => {
  try {
    const { communityId } = req.params;
    const groups = await communityQueries.getCommunityGroups(communityId);
    
    res.json({ groups });
  } catch (error) {
    console.error('Erro ao buscar grupos da comunidade:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// ==================== WEBSOCKET EVENTS ====================

io.on('connection', (socket) => {
  console.log(`🔌 Usuário conectado: ${socket.id}`);

  // Usuário faz login
  socket.on('user_login', async (userData) => {
    try {
      const { userId, phone, name } = userData;
      
      // Armazenar conexão do usuário
      connectedUsers.set(userId, {
        socketId: socket.id,
        phone,
        name,
        lastSeen: new Date()
      });

      // Atualizar status online no banco
      await userQueries.updateOnlineStatus(userId, true);

      // Entrar nas salas das conversas do usuário
      const conversations = await conversationQueries.getUserConversations(userId);
      conversations.forEach(conv => {
        socket.join(`conversation_${conv.id}`);
      });

      // Notificar outros usuários que este usuário está online
      socket.broadcast.emit('user_online', {
        userId,
        name,
        isOnline: true
      });

      console.log(`👤 ${name} (${phone}) fez login`);
    } catch (error) {
      console.error('Erro no login do usuário:', error);
    }
  });

  // Entrar em uma conversa específica
  socket.on('join_conversation', (conversationId) => {
    socket.join(`conversation_${conversationId}`);
    console.log(`📱 Socket ${socket.id} entrou na conversa ${conversationId}`);
  });

  // Sair de uma conversa
  socket.on('leave_conversation', (conversationId) => {
    socket.leave(`conversation_${conversationId}`);
    console.log(`📱 Socket ${socket.id} saiu da conversa ${conversationId}`);
  });

  // Usuário está digitando
  socket.on('typing_start', (data) => {
    socket.to(`conversation_${data.conversationId}`).emit('user_typing', {
      userId: data.userId,
      userName: data.userName,
      conversationId: data.conversationId
    });
  });

  // Usuário parou de digitar
  socket.on('typing_stop', (data) => {
    socket.to(`conversation_${data.conversationId}`).emit('user_stop_typing', {
      userId: data.userId,
      conversationId: data.conversationId
    });
  });

  // Marcar mensagem como lida
  socket.on('message_read', (data) => {
    socket.to(`conversation_${data.conversationId}`).emit('message_status_update', {
      messageId: data.messageId,
      userId: data.userId,
      status: 'read'
    });
  });

  // ==================== EVENTOS DE LIVE ====================

  // Iniciar live
  socket.on('start_live', async (data) => {
    const { liveId, liveData } = data;
    
    console.log(`🔴 Live iniciada: ${liveId} por ${liveData.creator?.name || 'Usuário'}`);
    
    // Verificar permissões para live em grupo
    if (liveData.type === 'group' && liveData.groupId) {
      try {
        const group = await conversationQueries.getGroupById(liveData.groupId);
        if (group && group.group_rules?.onlyAdminCanStartLive) {
          const isAdmin = group.created_by === socket.userId || group.admin_id === socket.userId;
          if (!isAdmin) {
            socket.emit('live_permission_denied', {
              error: 'Apenas o administrador do grupo pode iniciar transmissões ao vivo',
              groupId: liveData.groupId
            });
            return;
          }
        }
      } catch (error) {
        console.error('Erro ao verificar permissões de live:', error);
        socket.emit('live_error', {
          error: 'Erro ao verificar permissões',
          liveId
        });
        return;
      }
    }
    
    // Entrar na sala da live
    socket.join(`live_${liveId}`);
    
    // Notificar audiência baseado no tipo de live
    if (liveData.type === 'public') {
      // Notificar todos os usuários conectados
      socket.broadcast.emit('live_started', {
        liveId,
        liveData,
        streamer: connectedUsers.get(socket.userId) || { name: 'Usuário' }
      });
    } else if (liveData.type === 'group' && liveData.groupId) {
      // Notificar membros do grupo
      socket.to(`group_${liveData.groupId}`).emit('live_started', {
        liveId,
        liveData,
        streamer: connectedUsers.get(socket.userId) || { name: 'Usuário' }
      });
    } else if (liveData.type === 'contacts' && liveData.targetAudience) {
      // Notificar contatos específicos
      liveData.targetAudience.forEach(contactId => {
        const contact = connectedUsers.get(contactId);
        if (contact) {
          io.to(contact.socketId).emit('live_started', {
            liveId,
            liveData,
            streamer: connectedUsers.get(socket.userId) || { name: 'Usuário' }
          });
        }
      });
    }
  });

  // Encerrar live
  socket.on('end_live', (data) => {
    const { liveId } = data;
    
    console.log(`🔴 Live encerrada: ${liveId}`);
    
    // Notificar todos na sala da live
    socket.to(`live_${liveId}`).emit('live_ended', {
      liveId,
      endedAt: new Date()
    });
    
    // Sair da sala da live
    socket.leave(`live_${liveId}`);
  });

  // Entrar na live
  socket.on('join_live', (data) => {
    const { liveId } = data;
    
    console.log(`👁️ Usuário entrou na live: ${liveId}`);
    
    // Entrar na sala da live
    socket.join(`live_${liveId}`);
    
    // Notificar o streamer e outros espectadores
    socket.to(`live_${liveId}`).emit('live_viewer_joined', {
      liveId,
      viewer: connectedUsers.get(socket.userId) || { name: 'Usuário' },
      timestamp: new Date()
    });
  });

  // Sair da live
  socket.on('leave_live', (data) => {
    const { liveId } = data;
    
    console.log(`👁️ Usuário saiu da live: ${liveId}`);
    
    // Notificar o streamer e outros espectadores
    socket.to(`live_${liveId}`).emit('live_viewer_left', {
      liveId,
      viewer: connectedUsers.get(socket.userId) || { name: 'Usuário' },
      timestamp: new Date()
    });
    
    // Sair da sala da live
    socket.leave(`live_${liveId}`);
  });

  // Chat durante live
  socket.on('live_chat_message', (data) => {
    console.log(`💬 Mensagem na live ${data.liveId}: ${data.message}`);
    
    // Reenviar mensagem para todos na live
    io.to(`live_${data.liveId}`).emit('live_chat_message', {
      ...data,
      sender: connectedUsers.get(socket.userId) || { name: 'Usuário' }
    });
  });

  // Reação durante live
  socket.on('live_reaction', (data) => {
    console.log(`❤️ Reação na live ${data.liveId}: ${data.type}`);
    
    // Reenviar reação para todos na live
    io.to(`live_${data.liveId}`).emit('live_reaction', {
      ...data,
      sender: connectedUsers.get(socket.userId) || { name: 'Usuário' }
    });
  });

  // ==================== EVENTOS WEBRTC PARA LIVE ====================

  // Oferta WebRTC para live
  socket.on('live_offer', (data) => {
    const { liveId, offer, target } = data;
    
    if (target) {
      socket.to(target).emit('live_offer', {
        liveId,
        offer,
        from: socket.id
      });
    } else {
      socket.to(`live_${liveId}`).emit('live_offer', {
        liveId,
        offer,
        from: socket.id
      });
    }
  });

  // Resposta WebRTC para live
  socket.on('live_answer', (data) => {
    const { liveId, answer, target } = data;
    
    if (target) {
      socket.to(target).emit('live_answer', {
        liveId,
        answer,
        from: socket.id
      });
    } else {
      socket.to(`live_${liveId}`).emit('live_answer', {
        liveId,
        answer,
        from: socket.id
      });
    }
  });

  // Candidato ICE para live
  socket.on('live_ice_candidate', (data) => {
    const { liveId, candidate, target } = data;
    
    if (target) {
      socket.to(target).emit('live_ice_candidate', {
        liveId,
        candidate,
        from: socket.id
      });
    } else {
      socket.to(`live_${liveId}`).emit('live_ice_candidate', {
        liveId,
        candidate,
        from: socket.id
      });
    }
  });

  // Desconexão
  socket.on('disconnect', async () => {
    console.log(`🔌 Usuário desconectado: ${socket.id}`);
    
    // Encontrar e remover usuário da lista de conectados
    let disconnectedUserId = null;
    for (const [userId, userData] of connectedUsers.entries()) {
      if (userData.socketId === socket.id) {
        disconnectedUserId = userId;
        connectedUsers.delete(userId);
        break;
      }
    }

    if (disconnectedUserId) {
      try {
        // Atualizar status offline no banco
        await userQueries.updateOnlineStatus(disconnectedUserId, false);

        // Notificar outros usuários que este usuário está offline
        socket.broadcast.emit('user_offline', {
          userId: disconnectedUserId,
          isOnline: false,
          lastSeen: new Date()
        });
      } catch (error) {
        console.error('Erro ao atualizar status offline:', error);
      }
    }
  });
});

// ==================== INICIAR SERVIDOR ====================

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📡 WebSocket disponível em ws://localhost:${PORT}`);
  console.log(`🌐 API disponível em http://localhost:${PORT}/api`);
});

// Tratamento de erros
process.on('uncaughtException', (error) => {
  console.error('❌ Erro não capturado:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Promise rejeitada:', reason);
});
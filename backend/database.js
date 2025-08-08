const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Criar conexão com o banco de dados
const dbPath = path.join(__dirname, 'myfriend.db');
const db = new sqlite3.Database(dbPath);

// Inicializar tabelas
const initDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Tabela de usuários
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          phone TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          avatar TEXT,
          status TEXT DEFAULT 'Disponível',
          profile_link TEXT,
          is_online BOOLEAN DEFAULT 0,
          last_seen DATETIME DEFAULT CURRENT_TIMESTAMP,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Tabela de conversas
      db.run(`
        CREATE TABLE IF NOT EXISTS conversations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          type TEXT NOT NULL CHECK(type IN ('individual', 'group')),
          name TEXT,
          description TEXT,
          avatar TEXT,
          created_by INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (created_by) REFERENCES users (id)
        )
      `);

      // Tabela de participantes das conversas
      db.run(`
        CREATE TABLE IF NOT EXISTS conversation_participants (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          conversation_id INTEGER NOT NULL,
          user_id INTEGER NOT NULL,
          joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          is_admin BOOLEAN DEFAULT 0,
          FOREIGN KEY (conversation_id) REFERENCES conversations (id),
          FOREIGN KEY (user_id) REFERENCES users (id),
          UNIQUE(conversation_id, user_id)
        )
      `);

      // Tabela de mensagens
      db.run(`
        CREATE TABLE IF NOT EXISTS messages (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          conversation_id INTEGER NOT NULL,
          sender_id INTEGER NOT NULL,
          content TEXT NOT NULL,
          type TEXT NOT NULL CHECK(type IN ('text', 'image', 'audio', 'video')),
          file_url TEXT,
          reply_to INTEGER,
          is_deleted BOOLEAN DEFAULT 0,
          deleted_for_everyone BOOLEAN DEFAULT 0,
          sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (conversation_id) REFERENCES conversations (id),
          FOREIGN KEY (sender_id) REFERENCES users (id),
          FOREIGN KEY (reply_to) REFERENCES messages (id)
        )
      `);

      // Tabela de status de mensagens
      db.run(`
        CREATE TABLE IF NOT EXISTS message_status (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          message_id INTEGER NOT NULL,
          user_id INTEGER NOT NULL,
          status TEXT NOT NULL CHECK(status IN ('sent', 'delivered', 'read')),
          timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (message_id) REFERENCES messages (id),
          FOREIGN KEY (user_id) REFERENCES users (id),
          UNIQUE(message_id, user_id)
        )
      `);

      // Tabela de status dos usuários
      db.run(`
        CREATE TABLE IF NOT EXISTS user_status (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          content TEXT NOT NULL,
          type TEXT NOT NULL CHECK(type IN ('text', 'image', 'video')),
          background_color TEXT,
          file_url TEXT,
          expires_at DATETIME NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id)
        )
      `);

      // Tabela de visualizações de status
      db.run(`
        CREATE TABLE IF NOT EXISTS status_views (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          status_id INTEGER NOT NULL,
          viewer_id INTEGER NOT NULL,
          viewed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (status_id) REFERENCES user_status (id),
          FOREIGN KEY (viewer_id) REFERENCES users (id),
          UNIQUE(status_id, viewer_id)
        )
      `);

      // Tabela de usuários bloqueados
      db.run(`
        CREATE TABLE IF NOT EXISTS blocked_users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          blocker_id INTEGER NOT NULL,
          blocked_id INTEGER NOT NULL,
          blocked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (blocker_id) REFERENCES users (id),
          FOREIGN KEY (blocked_id) REFERENCES users (id),
          UNIQUE(blocker_id, blocked_id)
        )
      `);

      // Tabela de comunidades
      db.run(`
        CREATE TABLE IF NOT EXISTS communities (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          description TEXT,
          avatar TEXT,
          emoji TEXT,
          is_private BOOLEAN DEFAULT 0,
          created_by INTEGER NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (created_by) REFERENCES users (id)
        )
      `);

      // Tabela de membros das comunidades
      db.run(`
        CREATE TABLE IF NOT EXISTS community_members (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          community_id INTEGER NOT NULL,
          user_id INTEGER NOT NULL,
          role TEXT DEFAULT 'member' CHECK(role IN ('admin', 'moderator', 'member')),
          joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (community_id) REFERENCES communities (id),
          FOREIGN KEY (user_id) REFERENCES users (id),
          UNIQUE(community_id, user_id)
        )
      `);

      // Tabela de grupos dentro das comunidades
      db.run(`
        CREATE TABLE IF NOT EXISTS community_groups (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          community_id INTEGER NOT NULL,
          conversation_id INTEGER NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (community_id) REFERENCES communities (id),
          FOREIGN KEY (conversation_id) REFERENCES conversations (id),
          UNIQUE(community_id, conversation_id)
        )
      `);

      // Inserir usuários de demonstração
      db.run(`
        INSERT OR IGNORE INTO users (phone, name, avatar, status) VALUES 
        ('+5511999991111', 'João Silva', '👨', 'Disponível'),
        ('+5511999992222', 'Maria Santos', '👩', 'Ocupado'),
        ('+5511999993333', 'Ana Costa', '👩‍🦱', 'Estudando...'),
        ('+5511999994444', 'Pedro Lima', '👨‍🦲', 'No trabalho'),
        ('+5511999995555', 'Carlos Oliveira', '👨‍🦰', 'Dormindo...'),
        ('+5511999996666', 'Lucia Ferreira', '👩‍🦳', 'Viajando'),
        ('+5511999997777', 'Roberto Silva', '👨‍💼', 'Em reunião'),
        ('+5511999998888', 'Fernanda Costa', '👩‍💻', 'Programando...')
      `);

      console.log('✅ Banco de dados inicializado com sucesso!');
      resolve();
    });
  });
};

// Funções auxiliares para usuários
const userQueries = {
  // Criar ou atualizar usuário
  createOrUpdateUser: (phone, name, avatar = '👤') => {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT OR REPLACE INTO users (phone, name, avatar, is_online) VALUES (?, ?, ?, 1)`,
        [phone, name, avatar],
        function(err) {
          if (err) reject(err);
          else {
            db.get('SELECT * FROM users WHERE phone = ?', [phone], (err, user) => {
              if (err) reject(err);
              else resolve(user);
            });
          }
        }
      );
    });
  },

  // Buscar usuário por telefone
  findByPhone: (phone) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE phone = ?', [phone], (err, user) => {
        if (err) reject(err);
        else resolve(user);
      });
    });
  },

  // Buscar usuário por ID
  findById: (id) => {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE id = ?', [id], (err, user) => {
        if (err) reject(err);
        else resolve(user);
      });
    });
  },

  // Atualizar status online
  updateOnlineStatus: (userId, isOnline) => {
    return new Promise((resolve, reject) => {
      const lastSeen = isOnline ? null : new Date().toISOString();
      db.run(
        `UPDATE users SET is_online = ?, last_seen = COALESCE(?, last_seen) WHERE id = ?`,
        [isOnline ? 1 : 0, lastSeen, userId],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  },

  // Listar todos os usuários
  getAllUsers: () => {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM users ORDER BY name', (err, users) => {
        if (err) reject(err);
        else resolve(users);
      });
    });
  }
};

// Funções auxiliares para conversas
const conversationQueries = {
  // Criar conversa individual
  createIndividualConversation: (user1Id, user2Id) => {
    return new Promise((resolve, reject) => {
      // Verificar se já existe conversa entre esses usuários
      db.get(`
        SELECT c.* FROM conversations c
        JOIN conversation_participants cp1 ON c.id = cp1.conversation_id
        JOIN conversation_participants cp2 ON c.id = cp2.conversation_id
        WHERE c.type = 'individual' 
        AND cp1.user_id = ? AND cp2.user_id = ?
      `, [user1Id, user2Id], (err, existing) => {
        if (err) {
          reject(err);
          return;
        }

        if (existing) {
          resolve(existing);
          return;
        }

        // Criar nova conversa
        db.run(
          `INSERT INTO conversations (type, created_by) VALUES ('individual', ?)`,
          [user1Id],
          function(err) {
            if (err) {
              reject(err);
              return;
            }

            const conversationId = this.lastID;

            // Adicionar participantes
            db.run(
              `INSERT INTO conversation_participants (conversation_id, user_id) VALUES (?, ?), (?, ?)`,
              [conversationId, user1Id, conversationId, user2Id],
              (err) => {
                if (err) {
                  reject(err);
                } else {
                  db.get('SELECT * FROM conversations WHERE id = ?', [conversationId], (err, conversation) => {
                    if (err) reject(err);
                    else resolve(conversation);
                  });
                }
              }
            );
          }
        );
      });
    });
  },

  // Criar grupo
  createGroup: (name, description, createdBy, participantIds) => {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO conversations (type, name, description, created_by) VALUES ('group', ?, ?, ?)`,
        [name, description, createdBy],
        function(err) {
          if (err) {
            reject(err);
            return;
          }

          const conversationId = this.lastID;

          // Adicionar criador como admin
          const participants = [[conversationId, createdBy, 1]];
          
          // Adicionar outros participantes
          participantIds.forEach(id => {
            if (id !== createdBy) {
              participants.push([conversationId, id, 0]);
            }
          });

          const placeholders = participants.map(() => '(?, ?, ?)').join(', ');
          const values = participants.flat();

          db.run(
            `INSERT INTO conversation_participants (conversation_id, user_id, is_admin) VALUES ${placeholders}`,
            values,
            (err) => {
              if (err) {
                reject(err);
              } else {
                db.get('SELECT * FROM conversations WHERE id = ?', [conversationId], (err, conversation) => {
                  if (err) reject(err);
                  else resolve(conversation);
                });
              }
            }
          );
        }
      );
    });
  },

  // Buscar conversas do usuário
  getUserConversations: (userId) => {
    return new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          c.*,
          CASE 
            WHEN c.type = 'individual' THEN (
              SELECT u.name FROM users u 
              JOIN conversation_participants cp ON u.id = cp.user_id 
              WHERE cp.conversation_id = c.id AND cp.user_id != ?
            )
            ELSE c.name
          END as display_name,
          CASE 
            WHEN c.type = 'individual' THEN (
              SELECT u.avatar FROM users u 
              JOIN conversation_participants cp ON u.id = cp.user_id 
              WHERE cp.conversation_id = c.id AND cp.user_id != ?
            )
            ELSE c.avatar
          END as display_avatar,
          (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY sent_at DESC LIMIT 1) as last_message,
          (SELECT sent_at FROM messages WHERE conversation_id = c.id ORDER BY sent_at DESC LIMIT 1) as last_message_time
        FROM conversations c
        JOIN conversation_participants cp ON c.id = cp.conversation_id
        WHERE cp.user_id = ?
        ORDER BY last_message_time DESC
      `, [userId, userId, userId], (err, conversations) => {
        if (err) reject(err);
        else resolve(conversations);
      });
    });
  },

  // Buscar grupo por ID
  getGroupById: (groupId) => {
    return new Promise((resolve, reject) => {
      db.get(`
        SELECT 
          c.*,
          c.created_by as admin_id,
          '{"onlyAdminCanAddMembers": true, "onlyAdminCanStartLive": true, "onlyAdminCanManageGroup": true}' as group_rules
        FROM conversations c
        WHERE c.id = ? AND c.type = 'group'
      `, [groupId], (err, group) => {
        if (err) reject(err);
        else {
          if (group && group.group_rules) {
            group.group_rules = JSON.parse(group.group_rules);
          }
          resolve(group);
        }
      });
    });
  },

  // Verificar se usuário é membro do grupo
  isGroupMember: (groupId, userId) => {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM conversation_participants WHERE conversation_id = ? AND user_id = ?`,
        [groupId, userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(!!row);
        }
      );
    });
  },

  // Adicionar membros ao grupo
  addGroupMembers: (groupId, memberIds) => {
    return new Promise((resolve, reject) => {
      const placeholders = memberIds.map(() => '(?, ?, 0)').join(', ');
      const values = memberIds.flatMap(id => [groupId, id]);

      db.run(
        `INSERT OR IGNORE INTO conversation_participants (conversation_id, user_id, is_admin) VALUES ${placeholders}`,
        values,
        function(err) {
          if (err) reject(err);
          else resolve({ success: true, addedCount: this.changes });
        }
      );
    });
  },

  // Remover membro do grupo
  removeGroupMember: (groupId, userId) => {
    return new Promise((resolve, reject) => {
      db.run(
        `DELETE FROM conversation_participants WHERE conversation_id = ? AND user_id = ?`,
        [groupId, userId],
        function(err) {
          if (err) reject(err);
          else resolve({ success: true, removedCount: this.changes });
        }
      );
    });
  },

  // Atualizar configurações do grupo
  updateGroupSettings: (groupId, settings) => {
    return new Promise((resolve, reject) => {
      const { name, description, groupRules } = settings;
      const groupRulesJson = groupRules ? JSON.stringify(groupRules) : null;
      
      db.run(
        `UPDATE conversations SET name = ?, description = ? WHERE id = ? AND type = 'group'`,
        [name, description, groupId],
        function(err) {
          if (err) reject(err);
          else resolve({ success: true, updatedCount: this.changes });
        }
      );
    });
  },

  // Excluir grupo
  deleteGroup: (groupId) => {
    return new Promise((resolve, reject) => {
      db.serialize(() => {
        db.run('BEGIN TRANSACTION');
        
        // Excluir mensagens do grupo
        db.run(`DELETE FROM messages WHERE conversation_id = ?`, [groupId], (err) => {
          if (err) {
            db.run('ROLLBACK');
            reject(err);
            return;
          }
          
          // Excluir participantes do grupo
          db.run(`DELETE FROM conversation_participants WHERE conversation_id = ?`, [groupId], (err) => {
            if (err) {
              db.run('ROLLBACK');
              reject(err);
              return;
            }
            
            // Excluir o grupo
            db.run(`DELETE FROM conversations WHERE id = ? AND type = 'group'`, [groupId], function(err) {
              if (err) {
                db.run('ROLLBACK');
                reject(err);
              } else {
                db.run('COMMIT');
                resolve({ success: true, deletedCount: this.changes });
              }
            });
          });
        });
      });
    });
  }
};

// Funções auxiliares para mensagens
const messageQueries = {
  // Criar mensagem
  createMessage: (conversationId, senderId, content, type = 'text', fileUrl = null) => {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO messages (conversation_id, sender_id, content, type, file_url) VALUES (?, ?, ?, ?, ?)`,
        [conversationId, senderId, content, type, fileUrl],
        function(err) {
          if (err) {
            reject(err);
          } else {
            db.get(`
              SELECT m.*, u.name as sender_name, u.avatar as sender_avatar 
              FROM messages m 
              JOIN users u ON m.sender_id = u.id 
              WHERE m.id = ?
            `, [this.lastID], (err, message) => {
              if (err) reject(err);
              else resolve(message);
            });
          }
        }
      );
    });
  },

  // Buscar mensagens da conversa
  getConversationMessages: (conversationId, limit = 50, offset = 0) => {
    return new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          m.*,
          u.name as sender_name,
          u.avatar as sender_avatar
        FROM messages m
        JOIN users u ON m.sender_id = u.id
        WHERE m.conversation_id = ? AND m.is_deleted = 0
        ORDER BY m.sent_at DESC
        LIMIT ? OFFSET ?
      `, [conversationId, limit, offset], (err, messages) => {
        if (err) reject(err);
        else resolve(messages.reverse()); // Reverter para ordem cronológica
      });
    });
  },

  // Deletar mensagem
  deleteMessage: (messageId, userId, forEveryone = false) => {
    return new Promise((resolve, reject) => {
      if (forEveryone) {
        db.run(
          `UPDATE messages SET deleted_for_everyone = 1, content = '🚫 Esta mensagem foi apagada' WHERE id = ? AND sender_id = ?`,
          [messageId, userId],
          (err) => {
            if (err) reject(err);
            else resolve();
          }
        );
      } else {
        db.run(
          `UPDATE messages SET is_deleted = 1 WHERE id = ? AND sender_id = ?`,
          [messageId, userId],
          (err) => {
            if (err) reject(err);
            else resolve();
          }
        );
      }
    });
  }
};

// Funções auxiliares para bloqueios
const blockQueries = {
  // Bloquear usuário
  blockUser: (blockerId, blockedId) => {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT OR IGNORE INTO blocked_users (blocker_id, blocked_id) VALUES (?, ?)`,
        [blockerId, blockedId],
        function(err) {
          if (err) reject(err);
          else resolve({ success: true, message: 'Usuário bloqueado com sucesso' });
        }
      );
    });
  },

  // Desbloquear usuário
  unblockUser: (blockerId, blockedId) => {
    return new Promise((resolve, reject) => {
      db.run(
        `DELETE FROM blocked_users WHERE blocker_id = ? AND blocked_id = ?`,
        [blockerId, blockedId],
        function(err) {
          if (err) reject(err);
          else resolve({ success: true, message: 'Usuário desbloqueado com sucesso' });
        }
      );
    });
  },

  // Verificar se usuário está bloqueado
  isUserBlocked: (blockerId, blockedId) => {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM blocked_users WHERE blocker_id = ? AND blocked_id = ?`,
        [blockerId, blockedId],
        (err, row) => {
          if (err) reject(err);
          else resolve(!!row);
        }
      );
    });
  },

  // Verificar se foi bloqueado por alguém
  isBlockedBy: (userId, blockerId) => {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM blocked_users WHERE blocker_id = ? AND blocked_id = ?`,
        [blockerId, userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(!!row);
        }
      );
    });
  },

  // Listar usuários bloqueados
  getBlockedUsers: (userId) => {
    return new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          u.id,
          u.name,
          u.phone,
          u.avatar,
          u.status,
          bu.blocked_at
        FROM blocked_users bu
        JOIN users u ON bu.blocked_id = u.id
        WHERE bu.blocker_id = ?
        ORDER BY bu.blocked_at DESC
      `, [userId], (err, users) => {
        if (err) reject(err);
        else resolve(users);
      });
    });
  },

  // Contar usuários bloqueados
  getBlockedUsersCount: (userId) => {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT COUNT(*) as count FROM blocked_users WHERE blocker_id = ?`,
        [userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row.count);
        }
      );
    });
  }
};

// Funções auxiliares para comunidades
const communityQueries = {
  // Criar comunidade
  createCommunity: (name, description, avatar, emoji, isPrivate, createdBy) => {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO communities (name, description, avatar, emoji, is_private, created_by) VALUES (?, ?, ?, ?, ?, ?)`,
        [name, description, avatar, emoji, isPrivate ? 1 : 0, createdBy],
        function(err) {
          if (err) {
            reject(err);
          } else {
            // Adicionar o criador como admin da comunidade
            db.run(
              `INSERT INTO community_members (community_id, user_id, role) VALUES (?, ?, 'admin')`,
              [this.lastID, createdBy],
              (err) => {
                if (err) {
                  reject(err);
                } else {
                  db.get(`
                    SELECT c.*, u.name as creator_name 
                    FROM communities c 
                    JOIN users u ON c.created_by = u.id 
                    WHERE c.id = ?
                  `, [this.lastID], (err, community) => {
                    if (err) reject(err);
                    else resolve(community);
                  });
                }
              }
            );
          }
        }
      );
    });
  },

  // Buscar comunidades do usuário
  getUserCommunities: (userId) => {
    return new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          c.*,
          cm.role,
          cm.joined_at,
          u.name as creator_name,
          (SELECT COUNT(*) FROM community_members WHERE community_id = c.id) as member_count,
          (SELECT COUNT(*) FROM community_groups WHERE community_id = c.id) as group_count
        FROM communities c
        JOIN community_members cm ON c.id = cm.community_id
        JOIN users u ON c.created_by = u.id
        WHERE cm.user_id = ?
        ORDER BY cm.joined_at DESC
      `, [userId], (err, communities) => {
        if (err) reject(err);
        else resolve(communities);
      });
    });
  },

  // Buscar comunidades sugeridas (públicas que o usuário não participa)
  getSuggestedCommunities: (userId) => {
    return new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          c.*,
          u.name as creator_name,
          (SELECT COUNT(*) FROM community_members WHERE community_id = c.id) as member_count,
          (SELECT COUNT(*) FROM community_groups WHERE community_id = c.id) as group_count
        FROM communities c
        JOIN users u ON c.created_by = u.id
        WHERE c.is_private = 0 
        AND c.id NOT IN (
          SELECT community_id FROM community_members WHERE user_id = ?
        )
        ORDER BY member_count DESC, c.created_at DESC
        LIMIT 10
      `, [userId], (err, communities) => {
        if (err) reject(err);
        else resolve(communities);
      });
    });
  },

  // Buscar detalhes da comunidade
  getCommunityById: (communityId, userId = null) => {
    return new Promise((resolve, reject) => {
      db.get(`
        SELECT 
          c.*,
          u.name as creator_name,
          (SELECT COUNT(*) FROM community_members WHERE community_id = c.id) as member_count,
          (SELECT COUNT(*) FROM community_groups WHERE community_id = c.id) as group_count,
          ${userId ? `(SELECT role FROM community_members WHERE community_id = c.id AND user_id = ?) as user_role` : 'NULL as user_role'}
        FROM communities c
        JOIN users u ON c.created_by = u.id
        WHERE c.id = ?
      `, userId ? [userId, communityId] : [communityId], (err, community) => {
        if (err) reject(err);
        else resolve(community);
      });
    });
  },

  // Entrar na comunidade
  joinCommunity: (communityId, userId) => {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT OR IGNORE INTO community_members (community_id, user_id) VALUES (?, ?)`,
        [communityId, userId],
        function(err) {
          if (err) reject(err);
          else resolve({ success: true, message: 'Entrou na comunidade com sucesso' });
        }
      );
    });
  },

  // Sair da comunidade
  leaveCommunity: (communityId, userId) => {
    return new Promise((resolve, reject) => {
      db.run(
        `DELETE FROM community_members WHERE community_id = ? AND user_id = ?`,
        [communityId, userId],
        function(err) {
          if (err) reject(err);
          else resolve({ success: true, message: 'Saiu da comunidade com sucesso' });
        }
      );
    });
  },

  // Buscar grupos da comunidade
  getCommunityGroups: (communityId) => {
    return new Promise((resolve, reject) => {
      db.all(`
        SELECT 
          c.*,
          cg.created_at as added_to_community_at,
          (SELECT COUNT(*) FROM conversation_participants WHERE conversation_id = c.id) as member_count,
          (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY sent_at DESC LIMIT 1) as last_message,
          (SELECT sent_at FROM messages WHERE conversation_id = c.id ORDER BY sent_at DESC LIMIT 1) as last_message_time
        FROM conversations c
        JOIN community_groups cg ON c.id = cg.conversation_id
        WHERE cg.community_id = ?
        ORDER BY cg.created_at DESC
      `, [communityId], (err, groups) => {
        if (err) reject(err);
        else resolve(groups);
      });
    });
  },

  // Adicionar grupo à comunidade
  addGroupToCommunity: (communityId, conversationId) => {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT OR IGNORE INTO community_groups (community_id, conversation_id) VALUES (?, ?)`,
        [communityId, conversationId],
        function(err) {
          if (err) reject(err);
          else resolve({ success: true, message: 'Grupo adicionado à comunidade com sucesso' });
        }
      );
    });
  }
};

module.exports = {
  db,
  initDatabase,
  userQueries,
  conversationQueries,
  messageQueries,
  blockQueries,
  communityQueries
};
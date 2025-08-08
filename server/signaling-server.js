const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

// Configuração do CORS para permitir conexões do React Native
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    credentials: true
  }
});

app.use(cors());
app.use(express.json());

// Armazenar informações das salas e usuários
const rooms = new Map();
const users = new Map();

// Endpoint de status
app.get('/status', (req, res) => {
  res.json({ 
    status: 'online', 
    rooms: rooms.size, 
    users: users.size,
    timestamp: new Date().toISOString()
  });
});

io.on('connection', (socket) => {
  console.log(`Usuário conectado: ${socket.id}`);
  
  // Registrar usuário
  socket.on('register', (userData) => {
    users.set(socket.id, {
      id: socket.id,
      userId: userData.userId,
      name: userData.name,
      isOnline: true
    });
    
    console.log(`Usuário registrado: ${userData.name} (${userData.userId})`);
    
    // Notificar outros usuários sobre o status online
    socket.broadcast.emit('user-online', {
      userId: userData.userId,
      name: userData.name
    });
  });

  // Entrar em uma sala de chamada
  socket.on('join-room', (data) => {
    const { roomId, userId, userName, isGroup } = data;
    
    socket.join(roomId);
    
    if (!rooms.has(roomId)) {
      rooms.set(roomId, {
        id: roomId,
        participants: new Map(),
        isGroup: isGroup || false,
        createdAt: new Date()
      });
    }
    
    const room = rooms.get(roomId);
    room.participants.set(socket.id, {
      socketId: socket.id,
      userId,
      userName,
      joinedAt: new Date()
    });
    
    console.log(`${userName} entrou na sala ${roomId}`);
    
    // Notificar outros participantes
    socket.to(roomId).emit('user-joined', {
      userId,
      userName,
      socketId: socket.id
    });
    
    // Enviar lista de participantes para o novo usuário
    const participants = Array.from(room.participants.values())
      .filter(p => p.socketId !== socket.id);
    
    socket.emit('room-participants', participants);
  });

  // Sair da sala
  socket.on('leave-room', (data) => {
    const { roomId, userId, userName } = data;
    
    socket.leave(roomId);
    
    if (rooms.has(roomId)) {
      const room = rooms.get(roomId);
      room.participants.delete(socket.id);
      
      // Se a sala ficou vazia, remover
      if (room.participants.size === 0) {
        rooms.delete(roomId);
      }
      
      console.log(`${userName} saiu da sala ${roomId}`);
      
      // Notificar outros participantes
      socket.to(roomId).emit('user-left', {
        userId,
        userName,
        socketId: socket.id
      });
    }
  });

  // Sinalização WebRTC - Oferta
  socket.on('offer', (data) => {
    const { roomId, offer, targetSocketId } = data;
    
    if (targetSocketId) {
      // Chamada direta para um usuário específico
      socket.to(targetSocketId).emit('offer', {
        offer,
        fromSocketId: socket.id
      });
    } else {
      // Broadcast para toda a sala (chamada em grupo)
      socket.to(roomId).emit('offer', {
        offer,
        fromSocketId: socket.id
      });
    }
    
    console.log(`Oferta enviada na sala ${roomId}`);
  });

  // Sinalização WebRTC - Resposta
  socket.on('answer', (data) => {
    const { roomId, answer, targetSocketId } = data;
    
    if (targetSocketId) {
      socket.to(targetSocketId).emit('answer', {
        answer,
        fromSocketId: socket.id
      });
    } else {
      socket.to(roomId).emit('answer', {
        answer,
        fromSocketId: socket.id
      });
    }
    
    console.log(`Resposta enviada na sala ${roomId}`);
  });

  // Sinalização WebRTC - Candidatos ICE
  socket.on('ice-candidate', (data) => {
    const { roomId, candidate, targetSocketId } = data;
    
    if (targetSocketId) {
      socket.to(targetSocketId).emit('ice-candidate', {
        candidate,
        fromSocketId: socket.id
      });
    } else {
      socket.to(roomId).emit('ice-candidate', {
        candidate,
        fromSocketId: socket.id
      });
    }
  });

  // Iniciar chamada
  socket.on('start-call', (data) => {
    const { roomId, callType, targetUserId, callerName } = data;
    
    console.log(`Iniciando chamada ${callType} na sala ${roomId}`);
    
    // Notificar participantes sobre o início da chamada
    socket.to(roomId).emit('incoming-call', {
      roomId,
      callType,
      callerSocketId: socket.id,
      callerName,
      timestamp: new Date()
    });
  });

  // Aceitar chamada
  socket.on('accept-call', (data) => {
    const { roomId, callerSocketId } = data;
    
    socket.to(callerSocketId).emit('call-accepted', {
      roomId,
      accepterSocketId: socket.id
    });
    
    console.log(`Chamada aceita na sala ${roomId}`);
  });

  // Rejeitar chamada
  socket.on('reject-call', (data) => {
    const { roomId, callerSocketId, reason } = data;
    
    socket.to(callerSocketId).emit('call-rejected', {
      roomId,
      reason: reason || 'rejected',
      rejecterSocketId: socket.id
    });
    
    console.log(`Chamada rejeitada na sala ${roomId}`);
  });

  // Encerrar chamada
  socket.on('end-call', (data) => {
    const { roomId } = data;
    
    // Notificar todos na sala sobre o fim da chamada
    socket.to(roomId).emit('call-ended', {
      roomId,
      endedBy: socket.id,
      timestamp: new Date()
    });
    
    console.log(`Chamada encerrada na sala ${roomId}`);
  });

  // Controles de mídia
  socket.on('toggle-audio', (data) => {
    const { roomId, isEnabled } = data;
    
    socket.to(roomId).emit('user-audio-toggle', {
      socketId: socket.id,
      isEnabled
    });
  });

  socket.on('toggle-video', (data) => {
    const { roomId, isEnabled } = data;
    
    socket.to(roomId).emit('user-video-toggle', {
      socketId: socket.id,
      isEnabled
    });
  });

  // Desconexão
  socket.on('disconnect', () => {
    console.log(`Usuário desconectado: ${socket.id}`);
    
    // Remover usuário de todas as salas
    rooms.forEach((room, roomId) => {
      if (room.participants.has(socket.id)) {
        const participant = room.participants.get(socket.id);
        room.participants.delete(socket.id);
        
        // Notificar outros participantes
        socket.to(roomId).emit('user-left', {
          userId: participant.userId,
          userName: participant.userName,
          socketId: socket.id
        });
        
        // Remover sala se vazia
        if (room.participants.size === 0) {
          rooms.delete(roomId);
        }
      }
    });
    
    // Remover usuário da lista
    if (users.has(socket.id)) {
      const user = users.get(socket.id);
      users.delete(socket.id);
      
      // Notificar outros usuários sobre o status offline
      socket.broadcast.emit('user-offline', {
        userId: user.userId,
        name: user.name
      });
    }
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`🚀 Servidor de sinalização rodando na porta ${PORT}`);
  console.log(`📡 WebSocket endpoint: ws://localhost:${PORT}`);
  console.log(`🌐 Status endpoint: http://localhost:${PORT}/status`);
});

module.exports = { app, server, io };
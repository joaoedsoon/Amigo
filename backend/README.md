# MyFriend Messenger - Backend

Backend em Node.js com Express e Socket.io para o aplicativo MyFriend Messenger, fornecendo comunicação em tempo real entre usuários.

## 🚀 Funcionalidades

### 📡 API REST
- **Autenticação**: Login/registro de usuários
- **Usuários**: Busca e listagem de contatos
- **Conversas**: Criação de chats individuais e grupos
- **Mensagens**: Envio, recebimento e exclusão de mensagens

### 🔄 WebSocket (Tempo Real)
- **Mensagens instantâneas**: Envio e recebimento em tempo real
- **Status online/offline**: Indicadores de presença
- **Digitando**: Indicador quando usuário está digitando
- **Notificações**: Alertas de novas mensagens

### 🗄️ Banco de Dados
- **SQLite**: Banco local para desenvolvimento
- **Tabelas**: Usuários, conversas, mensagens, status
- **Dados demo**: Usuários pré-cadastrados para teste

## 📋 Pré-requisitos

- Node.js (versão 16 ou superior)
- npm ou yarn

## 🛠️ Instalação

1. **Navegue para o diretório do backend:**
   ```bash
   cd backend
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Inicie o servidor:**
   ```bash
   npm start
   ```

   Para desenvolvimento com auto-reload:
   ```bash
   npm run dev
   ```

## 🌐 Endpoints da API

### Autenticação
- `POST /api/auth/login` - Login/registro de usuário

### Usuários
- `GET /api/users` - Listar todos os usuários
- `GET /api/users/phone/:phone` - Buscar usuário por telefone

### Conversas
- `GET /api/conversations/:userId` - Buscar conversas do usuário
- `POST /api/conversations/individual` - Criar conversa individual
- `POST /api/conversations/group` - Criar grupo

### Mensagens
- `GET /api/messages/:conversationId` - Buscar mensagens da conversa
- `POST /api/messages` - Enviar mensagem
- `DELETE /api/messages/:messageId` - Deletar mensagem

## 🔌 Eventos WebSocket

### Cliente → Servidor
- `user_login` - Usuário faz login
- `join_conversation` - Entrar em conversa
- `leave_conversation` - Sair de conversa
- `typing_start` - Começar a digitar
- `typing_stop` - Parar de digitar
- `message_read` - Marcar mensagem como lida

### Servidor → Cliente
- `new_message` - Nova mensagem recebida
- `message_deleted` - Mensagem deletada
- `message_status_update` - Status da mensagem atualizado
- `user_online` - Usuário ficou online
- `user_offline` - Usuário ficou offline
- `user_typing` - Usuário está digitando
- `user_stop_typing` - Usuário parou de digitar

## 📊 Estrutura do Banco

### Tabela: users
- `id` - ID único do usuário
- `phone` - Número de telefone (único)
- `name` - Nome do usuário
- `avatar` - URL do avatar
- `status` - Status do usuário
- `is_online` - Status online/offline
- `last_seen` - Última vez visto

### Tabela: conversations
- `id` - ID único da conversa
- `type` - Tipo (individual/group)
- `name` - Nome (para grupos)
- `description` - Descrição (para grupos)
- `created_by` - Criador da conversa
- `created_at` - Data de criação

### Tabela: messages
- `id` - ID único da mensagem
- `conversation_id` - ID da conversa
- `sender_id` - ID do remetente
- `content` - Conteúdo da mensagem
- `type` - Tipo (text/image/audio/video)
- `file_url` - URL do arquivo (se aplicável)
- `sent_at` - Data de envio
- `is_deleted` - Se foi deletada
- `deleted_for_everyone` - Se foi deletada para todos

## 🧪 Dados de Teste

O banco é inicializado com usuários de demonstração:

1. **João Silva** - +5511999999999
2. **Maria Santos** - +5511888888888
3. **Pedro Costa** - +5511777777777
4. **Ana Oliveira** - +5511666666666
5. **Carlos Lima** - +5511555555555

## 🔧 Configuração

### Variáveis de Ambiente
Crie um arquivo `.env` (opcional):
```
PORT=3000
DB_PATH=./database.db
```

### CORS
O servidor está configurado para aceitar conexões de qualquer origem durante o desenvolvimento.

## 📱 Integração com Frontend

O frontend React Native se conecta automaticamente ao backend quando disponível:

- **URL da API**: `http://localhost:3000/api`
- **WebSocket**: `ws://localhost:3000`

Se o backend não estiver disponível, o app funciona em modo offline com dados simulados.

## 🐛 Solução de Problemas

### Erro de Porta em Uso
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

### Erro de Dependências
```bash
# Limpar cache e reinstalar
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Banco de Dados Corrompido
```bash
# Deletar e recriar banco
rm database.db
npm start
```

## 📈 Logs

O servidor exibe logs detalhados:
- 🔌 Conexões WebSocket
- 📨 Mensagens enviadas/recebidas
- 👤 Login/logout de usuários
- 🌐 Requisições da API
- ❌ Erros e exceções

## 🚀 Produção

Para deploy em produção:

1. Configure variáveis de ambiente
2. Use banco PostgreSQL ou MySQL
3. Configure HTTPS e WSS
4. Implemente autenticação JWT
5. Configure rate limiting
6. Use PM2 para gerenciamento de processos

## 📄 Licença

Este projeto é parte do MyFriend Messenger e está disponível para fins educacionais.
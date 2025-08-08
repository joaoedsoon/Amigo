# MyFriend Messenger

Um aplicativo de mensagens completo similar ao WhatsApp, desenvolvido com React Native e Expo.

## 🚀 Funcionalidades

### 🔄 Sistema de Mensagens Reais
- **💬 Chat em Tempo Real**: Mensagens instantâneas via WebSocket
- **👤 Autenticação**: Login/registro com número de telefone
- **🌐 Status Online**: Indicadores de presença em tempo real
- **✍️ Digitando**: Indicador quando usuário está digitando
- **📱 Modo Offline**: Funciona sem backend para demonstração

### 📱 Interface Completa
- **💬 Mensagens**: Interface de chat com suporte a texto, emojis e mídia
- **👥 Contatos**: Lista de contatos com busca e organização
- **📞 Chamadas**: Histórico de chamadas de voz e vídeo
- **📊 Status**: Visualização e criação de stories temporários
- **⚙️ Configurações**: Privacidade, notificações e configurações da conta

### ✅ Implementadas
- **Autenticação**: Login com número de telefone e código de verificação
- **Mensagens**: Envio de mensagens de texto, fotos e áudios
- **Chats Individuais**: Conversas privadas entre usuários
- **Grupos**: Criação de grupos e conversas em grupo
- **Exclusão de Mensagens**: Opções para excluir mensagens (para mim/para todos)
- **Status**: Compartilhamento de fotos, vídeos e textos como status
- **Perfil**: Configuração de foto, nome, recado e link clicável
- **Chamadas**: Histórico de chamadas de voz e vídeo
- **Contatos**: Lista de contatos com busca e convites
- **Configurações**: Privacidade, notificações e configurações da conta

## 🚀 Como Executar

### Pré-requisitos
1. **Node.js** (versão 16 ou superior)
   - Download: https://nodejs.org/
2. **Expo CLI**
   ```bash
   npm install -g @expo/cli
   ```
3. **Expo Go** (app no celular)
   - Android: Google Play Store
   - iOS: App Store

### 🎯 Execução Rápida (Recomendado)

**Para Windows:**
```bash
# Execute o script de desenvolvimento
start-dev.bat
```

Este script automaticamente:
- Verifica se o Node.js está instalado
- Instala dependências do frontend e backend
- Inicia o backend em uma nova janela
- Inicia o frontend com Expo

### 📱 Execução Manual

#### 1. Frontend (React Native)
```bash
# Instalar dependências
npm install

# Iniciar o projeto
npm start
```

#### 2. Backend (Node.js + Socket.io)
```bash
# Navegar para o backend
cd backend

# Instalar dependências
npm install

# Iniciar servidor
npm start

# Para desenvolvimento com auto-reload
npm run dev
```

### 📱 Abrir no Celular
- Escaneie o QR code com o app Expo Go
- Ou execute no emulador Android/iOS

### 🌐 URLs de Desenvolvimento
- **Frontend**: Expo Metro Bundler
- **Backend API**: http://localhost:3000/api
- **WebSocket**: ws://localhost:3000

## 📱 Como Usar

### Login
- Digite seu número de telefone
- Use o código `123456` para demonstração
- Ou clique em "Pular Login" para testar

### Navegação
- **Conversas**: Lista de chats e grupos
- **Status**: Visualize e crie status
- **Chamadas**: Histórico de chamadas
- **Configurações**: Ajustes do aplicativo

### Funcionalidades Principais
- **Enviar Mensagens**: Toque no chat e digite sua mensagem
- **Criar Grupo**: Toque no + nas conversas
- **Adicionar Status**: Toque no + na aba Status
- **Configurar Perfil**: Vá em Configurações > Perfil

## 🏗️ Estrutura do Projeto

```
my friend2/
├── src/
│   └── screens/
│       ├── LoginScreen.js          # Tela de login
│       ├── VerificationScreen.js   # Verificação de código
│       ├── ChatsScreen.js          # Lista de conversas
│       ├── ChatDetailScreen.js     # Chat individual
│       ├── GroupChatScreen.js      # Chat em grupo
│       ├── CreateGroupScreen.js    # Criar grupo
│       ├── StatusScreen.js         # Lista de status
│       ├── CreateStatusScreen.js   # Criar status
│       ├── StatusDetailScreen.js   # Visualizar status
│       ├── ProfileScreen.js        # Perfil do usuário
│       ├── CallsScreen.js          # Histórico de chamadas
│       ├── SettingsScreen.js       # Configurações
│       └── ContactsScreen.js       # Lista de contatos
├── App.js                          # Componente principal
├── package.json                    # Dependências
└── README.md                       # Este arquivo
```

## 🎨 Tecnologias Utilizadas

- **React Native**: Framework para desenvolvimento mobile
- **Expo**: Plataforma para desenvolvimento React Native
- **React Navigation**: Navegação entre telas
- **Expo Vector Icons**: Ícones do aplicativo
- **Expo Image Picker**: Seleção de imagens
- **Expo AV**: Reprodução de áudio e vídeo
- **Expo Camera**: Acesso à câmera

## 🔧 Funcionalidades Técnicas

### Autenticação
- Validação de número de telefone
- Simulação de envio de SMS
- Verificação de código

### Mensagens
- Interface similar ao WhatsApp
- Suporte a texto, imagens e áudio
- Timestamps e status de entrega
- Exclusão de mensagens

### Grupos
- Criação e gerenciamento de grupos
- Adição/remoção de participantes
- Mensagens em grupo

### Status
- Criação de status de texto, foto e vídeo
- Visualização com timer automático
- Respostas a status

### Perfil
- Upload de foto de perfil
- Edição de informações pessoais
- Links clicáveis

## 🚧 Próximas Funcionalidades

- [ ] Integração com backend real
- [ ] Notificações push
- [ ] Chamadas de voz e vídeo reais
- [ ] Backup na nuvem
- [ ] Criptografia end-to-end
- [ ] Temas personalizados
- [ ] Localização em tempo real
- [ ] Stickers e GIFs

## 📞 Suporte

Para dúvidas ou problemas:
1. Verifique se todas as dependências estão instaladas
2. Certifique-se de que o Expo CLI está atualizado
3. Reinicie o servidor de desenvolvimento
4. Limpe o cache: `npx expo start --clear`

## 📄 Licença

Este projeto é para fins educacionais e demonstração.

---

**Desenvolvido com ❤️ usando React Native e Expo**
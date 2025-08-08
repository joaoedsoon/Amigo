# 🔔 Sistema de Notificações - MyFriend Messenger

## 📋 Visão Geral

O sistema de notificações do MyFriend Messenger foi implementado para funcionar de forma similar ao WhatsApp, oferecendo notificações push inteligentes, gerenciamento de badges e navegação automática.

## ✨ Funcionalidades Implementadas

### 🔔 Notificações Push
- **Mensagens**: Notificações para novas mensagens recebidas
- **Chamadas**: Alertas para chamadas de voz e vídeo recebidas
- **Status**: Notificações quando contatos publicam novos status
- **Grupos**: Suporte completo para notificações em grupos

### 🎯 Notificações Inteligentes
- **Contexto Aware**: Não mostra notificações quando você está na conversa ativa
- **Background/Foreground**: Funciona tanto com app aberto quanto fechado
- **Badge Management**: Contador de mensagens não lidas no ícone do app
- **Auto-Clear**: Limpa badges automaticamente quando você abre conversas

### 🚀 Navegação Automática
- **Deep Linking**: Toque na notificação navega diretamente para a conversa
- **Suporte a Grupos**: Navegação específica para chats individuais e grupos
- **Chamadas**: Navegação automática para tela de videochamada

## 🏗️ Arquitetura

### 📁 Arquivos Principais

#### `src/services/NotificationService.js`
Serviço principal que gerencia todas as notificações:
- Configuração de canais Android
- Registro para push notifications
- Formatação de conteúdo das notificações
- Gerenciamento de badges
- Navegação automática

#### `src/services/SocketService.js` (Atualizado)
Integração com WebSocket para notificações em tempo real:
- Detecção de estado do app (foreground/background)
- Controle de conversa ativa
- Trigger automático de notificações

#### Telas Atualizadas
- `ChatDetailScreen.js`: Gerencia conversa ativa
- `GroupChatScreen.js`: Gerencia grupo ativo
- `App.js`: Inicialização do sistema

## 🔧 Configuração Técnica

### 📱 Canais de Notificação (Android)

```javascript
// Canal padrão
{
  name: 'default',
  importance: AndroidImportance.MAX,
  vibrationPattern: [0, 250, 250, 250],
  sound: 'default'
}

// Canal de mensagens
{
  name: 'Mensagens',
  importance: AndroidImportance.HIGH,
  vibrationPattern: [0, 250, 250, 250],
  lightColor: '#25D366'
}

// Canal de chamadas
{
  name: 'Chamadas',
  importance: AndroidImportance.MAX,
  vibrationPattern: [0, 1000, 500, 1000],
  lightColor: '#FF231F7C'
}
```

### 🎨 Formatação de Notificações

#### Mensagens Individuais
```
Título: Nome do Contato
Corpo: Conteúdo da mensagem
```

#### Mensagens em Grupo
```
Título: Nome do Grupo
Subtítulo: Nome do Remetente
Corpo: Remetente: Conteúdo da mensagem
```

#### Tipos de Mídia
- 📷 Foto
- 🎥 Vídeo
- 🎵 Áudio
- 📄 Documento
- 📍 Localização

## 🚀 Como Usar

### 1. Inicialização Automática
O sistema é inicializado automaticamente quando o usuário faz login:

```javascript
// No App.js
useEffect(() => {
  if (isAuthenticated) {
    NotificationService.initialize();
  }
}, [isAuthenticated]);
```

### 2. Notificações de Mensagens
Enviadas automaticamente via SocketService quando uma nova mensagem é recebida:

```javascript
// Exemplo de uso manual
NotificationService.showMessageNotification({
  senderId: 'user123',
  senderName: 'João Silva',
  content: 'Olá! Como você está?',
  conversationId: 'conv456',
  isGroup: false,
  messageType: 'text'
});
```

### 3. Notificações de Chamadas
```javascript
NotificationService.showCallNotification({
  callerId: 'user123',
  callerName: 'João Silva',
  callType: 'video', // ou 'voice'
  isGroup: false
});
```

### 4. Gerenciamento de Badge
```javascript
// Incrementar badge
NotificationService.incrementBadge();

// Definir número específico
NotificationService.updateBadgeCount(5);

// Limpar badge
NotificationService.clearBadge();
```

## 🔄 Fluxo de Funcionamento

### 📨 Recebimento de Mensagem

1. **WebSocket recebe mensagem** → `SocketService.on('new_message')`
2. **Verifica contexto**:
   - App está em background? ✅ Mostra notificação
   - Usuário está na conversa ativa? ❌ Não mostra notificação
   - Mensagem é do próprio usuário? ❌ Não mostra notificação
3. **Formata e exibe notificação**
4. **Incrementa badge**

### 👆 Toque na Notificação

1. **Sistema detecta toque** → `NotificationService.handleNotificationResponse()`
2. **Extrai dados da notificação** (tipo, IDs, etc.)
3. **Navega para tela apropriada**:
   - Mensagem → `ChatDetail` ou `GroupChat`
   - Chamada → `VideoCall`
   - Status → `Status`

### 📱 Mudança de Estado do App

1. **App vai para background** → Mantém notificações ativas
2. **App volta para foreground** → Limpa badge automaticamente
3. **Entra em conversa** → Define como conversa ativa
4. **Sai da conversa** → Remove conversa ativa

## 🛠️ Configurações Avançadas

### 🔕 Cancelar Notificações
```javascript
// Cancelar todas
NotificationService.cancelAllNotifications();

// Cancelar específica
NotificationService.cancelNotification('message_conv123_1234567890');
```

### 🎯 Configurar Navegação Personalizada
```javascript
// Definir referência de navegação
NotificationService.setNavigationRef(navigationRef);
```

### 📊 Obter Informações
```javascript
// Token push
const token = NotificationService.getExpoPushToken();

// Contador de badge atual
const count = NotificationService.getBadgeCount();
```

## 🔧 Dependências Necessárias

```json
{
  "expo-notifications": "~0.28.18",
  "expo-device": "~6.0.2"
}
```

## 📱 Permissões Necessárias

### Android (`app.json`)
```json
{
  "expo": {
    "android": {
      "permissions": [
        "RECEIVE_BOOT_COMPLETED",
        "VIBRATE",
        "WAKE_LOCK"
      ]
    },
    "notification": {
      "icon": "./assets/notification-icon.png",
      "color": "#25D366"
    }
  }
}
```

### iOS (`app.json`)
```json
{
  "expo": {
    "ios": {
      "supportsTablet": true
    },
    "notification": {
      "iosDisplayInForeground": true
    }
  }
}
```

## 🧪 Testando o Sistema

### 1. Teste Básico
1. Abra o app e faça login
2. Navegue para uma conversa
3. Minimize o app
4. Envie uma mensagem de outro dispositivo
5. Verifique se a notificação aparece

### 2. Teste de Contexto
1. Abra uma conversa específica
2. Envie mensagem para essa conversa
3. Verifique que NÃO aparece notificação
4. Envie mensagem para outra conversa
5. Verifique que aparece notificação

### 3. Teste de Navegação
1. Receba uma notificação
2. Toque na notificação
3. Verifique se navega para a conversa correta

## 🐛 Solução de Problemas

### ❌ Notificações não aparecem
- Verifique se as permissões foram concedidas
- Confirme se o dispositivo é físico (não funciona no simulador)
- Verifique logs do console para erros

### ❌ Badge não atualiza
- Reinicie o app
- Verifique se `expo-device` está instalado
- Confirme configurações no `app.json`

### ❌ Navegação não funciona
- Verifique se `navigationRef` foi configurado
- Confirme se as rotas existem no navegador
- Verifique logs de erro na navegação

## 🔮 Próximos Passos

### 🚀 Melhorias Planejadas
- [ ] Notificações push via servidor
- [ ] Personalização de sons
- [ ] Notificações programadas
- [ ] Grupos de notificações
- [ ] Respostas rápidas
- [ ] Ações nas notificações

### 🎯 Otimizações
- [ ] Cache de notificações
- [ ] Throttling para muitas mensagens
- [ ] Configurações de usuário
- [ ] Modo não perturbe

## 📞 Suporte

Para dúvidas ou problemas com o sistema de notificações:
1. Verifique os logs do console
2. Confirme as permissões do dispositivo
3. Teste em dispositivo físico
4. Verifique a documentação do Expo Notifications

---

**Sistema implementado com ❤️ para proporcionar a melhor experiência de notificações!**
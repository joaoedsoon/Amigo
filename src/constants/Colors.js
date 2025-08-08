// Paleta de cores do aplicativo MyFriend
export const Colors = {
  // Cores principais (Azul Moderno)
  primary: '#007AFF',        // Azul principal
  primaryDark: '#0056CC',    // Azul escuro
  primaryLight: '#4DA2FF',   // Azul claro
  
  // Cores de apoio
  accent: '#34C759',         // Verde para ações positivas
  warning: '#FF9500',        // Laranja para avisos
  danger: '#FF3B30',         // Vermelho para erros
  
  // Cores neutras
  background: '#FFFFFF',     // Fundo principal
  backgroundSecondary: '#F2F2F7', // Fundo secundário
  backgroundDark: '#1C1C1E', // Fundo escuro
  
  // Cores de texto
  text: '#000000',           // Texto principal
  textSecondary: '#8E8E93',  // Texto secundário
  textLight: '#FFFFFF',      // Texto claro
  textMuted: '#C7C7CC',      // Texto esmaecido
  
  // Cores de interface
  border: '#E5E5EA',         // Bordas
  separator: '#C6C6C8',      // Separadores
  shadow: '#000000',         // Sombras
  
  // Cores específicas do chat
  messageSent: '#007AFF',    // Mensagem enviada (azul)
  messageReceived: '#E5E5EA', // Mensagem recebida (cinza)
  messageText: '#FFFFFF',    // Texto da mensagem enviada
  messageTextReceived: '#000000', // Texto da mensagem recebida
  
  // Status online/offline
  online: '#34C759',         // Verde para online
  offline: '#8E8E93',        // Cinza para offline
  
  // Cores do status/stories
  statusRing: '#007AFF',     // Anel do status não visualizado
  statusRingViewed: '#C7C7CC', // Anel do status visualizado
  
  // Cores de estado
  success: '#34C759',        // Sucesso
  error: '#FF3B30',          // Erro
  info: '#007AFF',           // Informação
  
  // Transparências
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',
  overlayDark: 'rgba(0, 0, 0, 0.7)',
};

// Gradientes
export const Gradients = {
  primary: ['#007AFF', '#4DA2FF'],
  primaryDark: ['#0056CC', '#007AFF'],
  accent: ['#34C759', '#30D158'],
  header: ['#007AFF', '#0056CC'],
};

// Cores para diferentes temas de status
export const StatusColors = {
  backgrounds: [
    '#007AFF', '#0056CC', '#4DA2FF', '#34C759',
    '#FF9500', '#FF3B30', '#AF52DE', '#FF2D92',
    '#5856D6', '#32D74B', '#FF6B35', '#6C5CE7'
  ],
  textColors: [
    '#FFFFFF', '#000000'
  ]
};

export default Colors;
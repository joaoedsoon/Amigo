# 🛠️ Guia de Instalação - MyFriend Messenger

## 🔄 Dois Modos de Funcionamento

### 🌐 Modo Completo (Mensagens Reais)
- ✅ Mensagens reais entre usuários
- ✅ Status online/offline em tempo real
- ✅ Indicador de digitação
- ✅ Banco de dados SQLite
- ✅ Comunicação WebSocket
- **Requisito**: Node.js instalado

### 📱 Modo Demonstração (Apenas Interface)
- ✅ Interface completa e navegação
- ✅ Mensagens simuladas localmente
- ❌ Sem comunicação real entre usuários
- **Requisito**: Apenas Expo CLI

## ⚠️ IMPORTANTE: Instalação do Node.js

Para usar o **sistema de mensagens reais**, você precisa instalar o Node.js.

### 📥 Passo 1: Baixar e Instalar Node.js

1. **Acesse o site oficial**: https://nodejs.org/
2. **Baixe a versão LTS** (recomendada para a maioria dos usuários)
3. **Execute o instalador** e siga as instruções
4. **Reinicie o computador** após a instalação

### ✅ Passo 2: Verificar a Instalação

Abra o PowerShell ou Prompt de Comando e digite:

```bash
node --version
npm --version
```

Se aparecer as versões, a instalação foi bem-sucedida!

### 📱 Passo 3: Instalar Expo CLI

No PowerShell/Prompt, execute:

```bash
npm install -g @expo/cli
```

### 🛠️ Passo 4: Instalar Dependências do Projeto

Navegue até a pasta do projeto e execute:

```bash
cd "c:\Users\Joao Edson\Desktop\my friend2"
npm install
```

### 🚀 Passo 5: Executar o Aplicativo

#### Opção A: Script Automático (Recomendado)
```bash
# Execute o arquivo de desenvolvimento:
start-dev.bat
```
Este script automaticamente:
- Verifica se o Node.js está instalado
- Instala dependências do frontend e backend
- Inicia o backend em uma nova janela
- Inicia o frontend com Expo

#### Opção B: Execução Manual

**Frontend (sempre necessário):**
```bash
npx expo start
```

**Backend (para mensagens reais):**
```bash
# Em um novo terminal:
cd backend
npm install
npm start
```

### 📱 Passo 6: Testar no Celular

1. **Instale o Expo Go** no seu celular:
   - Android: https://play.google.com/store/apps/details?id=host.exp.exponent
   - iOS: https://apps.apple.com/app/expo-go/id982107779

2. **Escaneie o QR Code** que aparece no terminal

3. **Teste o aplicativo** no seu celular!

## 🎯 Funcionalidades Principais

### ✅ Login e Autenticação
- Digite qualquer número de telefone
- Use o código `123456` para entrar
- Ou clique em "Pular Login" para demonstração

### 💬 Mensagens
- Envie mensagens de texto
- Compartilhe fotos e áudios
- Exclua mensagens (para mim/para todos)

### 👥 Grupos
- Crie grupos de conversa
- Adicione participantes
- Converse em grupo

### 📸 Status
- Publique fotos, vídeos e textos
- Visualize status dos contatos
- Responda aos status

### 👤 Perfil
- Configure sua foto de perfil
- Adicione nome e recado
- Inclua links clicáveis

### 📞 Chamadas
- Visualize histórico de chamadas
- Simule chamadas de voz e vídeo

## 🔧 Solução de Problemas

### Erro: "npm não é reconhecido"
- **Solução**: Instale o Node.js conforme o Passo 1

### Erro: "expo não é reconhecido"
- **Solução**: Execute `npm install -g @expo/cli`

### Erro ao instalar dependências
- **Solução**: 
  1. Feche todos os terminais
  2. Abra um novo PowerShell como Administrador
  3. Execute `npm install` novamente

### QR Code não funciona
- **Solução**:
  1. Certifique-se de que o celular e computador estão na mesma rede Wi-Fi
  2. Tente pressionar 'a' para Android ou 'i' para iOS no terminal

## 📞 Precisa de Ajuda?

Se encontrar problemas:

1. **Verifique se o Node.js está instalado**: `node --version`
2. **Atualize o npm**: `npm install -g npm@latest`
3. **Limpe o cache**: `npx expo start --clear`
4. **Reinicie o computador** e tente novamente

## 🎉 Pronto!

Após seguir todos os passos, você terá um aplicativo de mensagens completo funcionando no seu celular!

---

**Desenvolvido com ❤️ para demonstrar as capacidades do React Native**
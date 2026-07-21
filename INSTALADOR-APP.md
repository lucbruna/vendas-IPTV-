# 📱 INSTALADOR PROFISSIONAL - APP ANDROID IPTV

## 🎯 O que é este instalador?

Este é um instalador profissional para o app Android do **Sistema de Vendas Automáticas IPTV**. O app permite gerenciar produtos, códigos, pedidos e configurações diretamente do celular.

---

## 📋 Pré-requisitos

### Para Todos os Métodos:
- **Node.js 18+** - [Baixar](https://nodejs.org)
- **npm** (vem com Node.js)

### Para APK Local:
- **Android Studio** - [Baixar](https://developer.android.com/studio)
- **Android SDK** (configurado via Android Studio)
- **Java JDK 8+** - [Baixar](https://adoptium.net)

### Para APK na Nuvem:
- **Conta no Expo** - [Criar](https://expo.dev)

---

## 🚀 Métodos de Instalação

### Método 1: Expo Go (Mais Rápido - Para Teste)

**Ideal para:** Testar o app rapidamente

1. Instale **Expo Go** na Play Store (gratuito)
2. Execute:
   ```bash
   cd E:\iptv-sales-system\app
   npm install
   npx expo start
   ```
3. Escaneie o QR Code com o Expo Go
4. Pronto! App rodando no celular

**Vantagens:**
- Rápido e fácil
- Atualizações instantâneas
- Não precisa de build

**Desvantagens:**
- Precisa do Expo Go instalado
- Não parece app "de verdade"

---

### Método 2: APK Local (Recomendado)

**Ideal para:** Ter um app instalável profissional

#### Passo 1: Gerar Certificado de Assinatura
```bash
cd E:\iptv-sales-system\app
generate-keystore.bat
```

Siga as instruções na tela para criar o certificado.

#### Passo 2: Build do APK
```bash
cd E:\iptv-sales-system\app
build-apk.bat
```

Escolha a opção **1. Build Local**

#### Passo 3: Instalar no Celular

1. Ative **"Fontes desconhecidas"** nas configurações do Android:
   - Configurações > Segurança > Fontes desconhecidas (ativar)

2. Transfira o APK para o celular:
   - USB: Conecte o celular e copie o arquivo
   - Email: Envie para si mesmo
   - Bluetooth/WiFi Direct

3. Toque no arquivo APK para instalar

4. Conceda as permissões necessárias

**Localização do APK:**
```
android\app\build\outputs\apk\release\app-release.apk
```

---

### Método 3: App Bundle (Para Play Store)

**Ideal para:** Publicar na Google Play Store

1. Crie conta no [Expo EAS](https://expo.dev)
2. Execute:
   ```bash
   cd E:\iptv-sales-system\app
   eas login
   eas build --platform android --profile production
   ```
3. Acompanhe o build em expo.dev
4. Baixe o `.aab` para upload na Play Store

---

## ⚙️ Configuração do App

### Configurar IP do Servidor

Após instalar o app, configure o IP do servidor:

1. Abra o app
2. Vá na aba **Configurações**
3. Insira o IP do servidor backend:
   - **Mesmo computador:** `http://localhost:3000`
   - **Rede local:** `http://192.168.1.100:3000`
   - **Internet:** `http://seu-ip-publico:3000`

### Alterar IP Antes do Build

Para alterar o IP antes de gerar o APK:

1. Edite o arquivo `app\App.js`
2. Localize a linha:
   ```javascript
   const API_URL = 'http://SEU_IP:3000';
   ```
3. Substitua pelo IP do seu servidor
4. Salve e faça o build novamente

---

## 🔧 Solução de Problemas

### App não conecta ao servidor

1. Verifique se o backend está rodando:
   ```bash
   cd E:\iptv-sales-system\backend
   node server.js
   ```

2. Verifique o IP configurado no app

3. Teste a conexão no navegador:
   ```
   http://SEU_IP:3000/api/dashboard
   ```

4. Verifique se o firewall não está bloqueando

### APK não instala

1. Ative **"Fontes desconhecidas"**
2. Verifique se o APK não está corrompido
3. Libere espaço no celular
4. Reinicie o celular e tente novamente

### App crashes (para de funcionar)

1. Limpe os dados do app:
   - Configurações > Apps > IPTV Admin > Limpar dados

2. Desinstale e reinstale o APK

3. Verifique se o backend está rodando

---

## 📁 Estrutura de Arquivos

```
iptv-sales-system/
├── app/
│   ├── App.js                    # Código fonte do app
│   ├── package.json              # Dependências
│   ├── app.json                  # Configuração Expo
│   ├── eas.json                  # Configuração EAS Build
│   ├── assets/                   # Ícones e imagens
│   │   ├── icon.png              # Ícone do app
│   │   ├── splash.png            # Tela de splash
│   │   └── adaptive-icon.png     # Ícone adaptativo
│   ├── keystore/                 # Certificados de assinatura
│   │   └── iptv-admin.jks        # Seu certificado
│   ├── android/                  # Projeto Android (gerado)
│   │   └── app/
│   │       └── build/
│   │           └── outputs/
│   │               └── apk/
│   │                   └── release/
│   │                       └── app-release.apk  # ← APK pronto!
│   ├── build-apk.bat             # Script de build
│   └── generate-keystore.bat     # Gerar certificado
├── backend/                      # Servidor Node.js
├── instalar-app.bat              # Instalador completo
└── INSTALADOR-APP.md             # Este arquivo
```

---

## 🔐 Segurança

### Certificado de Assinatura

O certificado (`.jks`) é essencial para:
- Instalar o APK em dispositivos
- Atualizar o app na Play Store
- Garantir que seu app é autêntico

**IMPORTANTE:**
- **Guarde** o certificado em local seguro
- **Nunca perca** a senha
- **Nunca compartilhe** o certificado

### Backup

Faça backup regularmente:
1. Copie a pasta `keystore/`
2. Anote a senha em local seguro
3. Guarde em nuvem ou HD externo

---

## 📊 Comparação dos Métodos

| Característica | Expo Go | APK Local | App Bundle |
|----------------|---------|-----------|------------|
| **Velocidade** | ⚡ Rápido | 🐢 Lento | 🐢 Lento |
| **Dificuldade** | Fácil | Médio | Difícil |
| **Precisa conta** | Não | Não | Sim |
| **Parece app real** | Não | Sim | Sim |
| **Atualizações** | Automático | Manual | Via Play Store |
| **Distribuição** | QR Code | Arquivo | Play Store |
| **Custo** | Grátis | Grátis | $25 (único) |

---

## 🆘 Suporte

### Problemas Comuns

1. **"Node.js não encontrado"**
   - Instale o Node.js em https://nodejs.org

2. **"Android SDK não encontrado"**
   - Instale o Android Studio
   - Configure ANDROID_HOME

3. **"Build falhou"**
   - Verifique se todas as dependências estão instaladas
   - Execute `npm install` novamente

4. **"App não conecta"**
   - Verifique o IP no app
   - Teste no navegador: `http://IP:3000`

### Contato

Para suporte técnico, acesse:
- Documentação do projeto
- Issues no GitHub (se aplicável)

---

## 📝 Atualizações

### Versão 1.0.0
- App inicial com funcionalidades básicas
- Dashboard, Produtos, Códigos, Pedidos, Config
- Build APK disponível

---

## ✅ Checklist de Instalação

- [ ] Node.js instalado
- [ ] Dependências instaladas (`npm install`)
- [ ] Backend rodando (`node server.js`)
- [ ] WhatsApp conectado
- [ ] Certificado gerado (para APK)
- [ ] APK buildado
- [ ] APK instalado no celular
- [ ] IP configurado no app
- [ ] Teste de conexão OK

---

**Desenvolvido com ❤️ para o Sistema de Vendas Automáticas IPTV**

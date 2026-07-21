# 📱 App Android - IPTV Admin

## Visão Geral

App Android profissional para gerenciar o Sistema de Vendas Automáticas IPTV. Permite controlar produtos, códigos, pedidos e configurações diretamente do celular.

---

## 🚀 Início Rápido

### Opção 1: Expo Go (Mais Rápido)

```bash
# Instalar dependências
npm install

# Iniciar o app
npx expo start
```

1. Instale **Expo Go** na Play Store
2. Escaneie o QR Code
3. Pronto!

### Opção 2: APK Profissional

```bash
# Gerar certificado de assinatura
generate-keystore.bat

# Build do APK
build-apk.bat
```

1. Escolha "Build Local"
2. Aguarde a compilação
3. Instale o APK no celular

---

## ⚙️ Configuração

### Configurar IP do Servidor

1. Abra o app
2. Vá na aba **Configurações**
3. Insira o IP do servidor:
   - Local: `http://localhost:3000`
   - Rede: `http://192.168.1.100:3000`

### Ou use o script:

```bash
configurar-app.bat
```

---

## 📦 Build

### Requisitos

- Node.js 18+
- Android Studio (para APK local)
- Java JDK 8+ (para APK local)
- Conta Expo (para APK na nuvem)

### Scripts Disponíveis

| Script | Descrição |
|--------|-----------|
| `build-apk.bat` | Build do APK |
| `generate-keystore.bat` | Gerar certificado |
| `configurar-app.bat` | Configurar IP |

### Build Local

```bash
build-apk.bat
# Escolha: 1. Build Local
```

### Build na Nuvem

```bash
# Login no Expo
eas login

# Build na nuvem
eas build --platform android --profile production
```

---

## 📁 Estrutura

```
app/
├── App.js              # Código fonte principal
├── package.json        # Dependências
├── app.json            # Configuração Expo
├── eas.json            # Configuração EAS Build
├── assets/             # Ícones e imagens
│   ├── icon.png
│   ├── splash.png
│   └── adaptive-icon.png
├── keystore/           # Certificados
├── android/            # Projeto Android (gerado)
├── build-apk.bat       # Script de build
├── generate-keystore.bat
└── configurar-app.bat
```

---

## 🔐 Assinatura do APK

### Gerar Certificado

```bash
generate-keystore.bat
```

Siga as instruções na tela para:
- Definir nome do arquivo
- Criar senha
- Informar dados pessoais

### Importante

- **Guarde** o certificado em local seguro
- **Nunca perca** a senha
- **Nunca compartilhe** o certificado

---

## 🛠️ Solução de Problemas

### App não conecta

1. Verifique se o backend está rodando
2. Teste no navegador: `http://IP:3000/api/dashboard`
3. Verifique o IP configurado no app

### APK não instala

1. Ative "Fontes desconhecidas"
2. Verifique o espaço em disco
3. Reinicie o celular

### Build falhou

1. Execute `npm install` novamente
2. Verifique se Android Studio está instalado
3. Verifique o ANDROID_HOME

---

## 📱 Funcionalidades

- **Dashboard**: Visão geral do negócio
- **Produtos**: Gerenciar produtos
- **Códigos**: Adicionar/remover códigos IPTV
- **Pedidos**: Controlar pedidos
- **Configurações**: Ajustes do sistema

---

## 🔄 Atualizações

Para atualizar o app:

1. Altere o código em `App.js`
2. Faça novo build:
   ```bash
   build-apk.bat
   ```
3. Desinstale a versão anterior
4. Instale o novo APK

---

## 📞 Suporte

- Consulte `INSTALADOR-APP.md` na raiz do projeto
- Verifique o `LEIA-ME.txt` para informações gerais

---

**Versão:** 1.0.0
**Plataforma:** Android (React Native / Expo)

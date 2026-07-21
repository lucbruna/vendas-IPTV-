# Sistema de Vendas Automaticas IPTV

Sistema completo de vendas via WhatsApp para IPTV e produtos virtuais. Roda 24h no PC, atende clientes automaticamente e entrega codigos IPTV instantaneamente.

## Funcionalidades

- Vendas 100% automaticas via WhatsApp
- App Android (Expo/React Native)
- Painel admin web e mobile
- Gestao de codigos IPTV (estoque/vendidos)
- Pagamento PIX (entrega instantanea)
- Notificacoes para o admin

## Instalacao

```bash
# Windows
instalar.bat
iniciar.bat

# Manual
cd backend && npm install && node server.js
cd app && npm install && npx expo start
```

## Como Usar

1. Inicie o backend e escaneie o QR Code do WhatsApp
2. Acesse o admin em http://localhost:3000
3. Adicione produtos e codigos IPTV
4. Configure sua chave PIX
5. Clientes irao comprar pelo WhatsApp automaticamente

## Tech Stack

- Backend: Node.js + Express + SQLite
- WhatsApp: whatsapp-web.js (gratuito)
- App: React Native + Expo
- Admin: HTML/CSS/JS

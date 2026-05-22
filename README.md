# Barbearia SaaS - Sistema de Agendamento

Sistema completo de agendamento para barbearias com notificações WhatsApp, push notifications e dashboard financeiro.

## 🚀 Funcionalidades

- ✅ Sistema de agendamento online
- ✅ Autenticação com NextAuth.js (roles: admin, barbeiro, cliente)
- ✅ Perfil do cliente com histórico de agendamentos
- ✅ Perfil do barbeiro com agenda e estatísticas
- ✅ Dashboard administrativo com métricas financeiras
- ✅ Notificações via WhatsApp Business API
- ✅ Push Notifications no navegador
- ✅ Gestão de serviços e preços
- ✅ Controle de horários disponíveis
- ✅ Sistema de pagamentos

## 🛠️ Tecnologias

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Banco de dados**: MongoDB com Mongoose
- **Autenticação**: NextAuth.js
- **Notificações**: WhatsApp Business API, Web Push API

## 📋 Pré-requisitos

- Node.js 18+ 
- MongoDB (local ou Atlas)
- Conta WhatsApp Business API (opcional)

## 🔧 Instalação

1. Instale as dependências:
```bash
npm install
```

2. Configure as variáveis de ambiente no arquivo .env.local

3. Inicie o MongoDB localmente ou use MongoDB Atlas

4. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

5. Acesse http://localhost:3000

## 📱 Configuração

### MongoDB
Configure a URL de conexão no .env.local:
```
MONGODB_URI=mongodb://localhost:27017/barbearia-saas
```

### NextAuth
Gere uma chave secreta:
```bash
openssl rand -base64 32
```

### WhatsApp (opcional)
Configure as credenciais da WhatsApp Business API no .env.local

### Push Notifications (opcional)
Gere chaves VAPID:
```bash
npx web-push generate-vapid-keys
```

## 📊 Estrutura do Projeto

```
barbearia-saas/
├── app/
│   ├── api/              # API Routes
│   ├── admin/            # Páginas admin
│   ├── barbeiro/         # Páginas barbeiro
│   ├── cliente/          # Páginas cliente
│   └── auth/             # Autenticação
├── lib/
│   ├── auth/             # Config NextAuth
│   ├── db/               # Models Mongoose
│   └── utils/            # Utilitários
└── components/           # Componentes React
```

## 🔐 Roles

- **Admin**: Acesso total, dashboard financeiro
- **Barbeiro**: Gerenciar agenda e atendimentos
- **Cliente**: Criar e gerenciar agendamentos

## 📄 Licença

MIT

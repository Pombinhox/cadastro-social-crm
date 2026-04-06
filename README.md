# CadSocial — CRM Governo

Sistema de Cadastro e Gerenciamento de Pessoas para Programas Sociais do Governo.

## 🏗️ Stack Tecnológica

| Camada | Tecnologia |
|--------|-----------|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express |
| Banco de Dados | MySQL + Sequelize |
| Autenticação | JWT + bcrypt |
| PDF | @react-pdf/renderer |

## 📦 Pré-requisitos

- **Node.js** 18+ instalado
- **MySQL** 8.0+ rodando localmente
- **npm** 9+

## 🚀 Como Rodar

### 1. Banco de Dados
Crie o banco de dados no MySQL:
```sql
CREATE DATABASE governo_crm;
```

### 2. Backend
```bash
cd server
npm install
npm run seed    # Cria admin e usuário de teste
npm run dev     # Inicia na porta 3001
```

### 3. Frontend
```bash
cd client
npm install
npm run dev     # Inicia na porta 5173
```

### 4. Acessar
Abra o navegador em: **http://localhost:5173**

## 🔑 Credenciais Padrão

| Tipo | Email | Senha |
|------|-------|-------|
| Admin | admin@governo.com | admin123 |
| Usuário | usuario@teste.com | teste123 |

## 📋 Funcionalidades

- ✅ Cadastro e Login de usuários (JWT)
- ✅ Formulário multi-step de inscrição (4 etapas)
- ✅ Auto-preenchimento de endereço por CEP (ViaCEP)
- ✅ Salvar rascunho local (offline)
- ✅ Dashboard com estatísticas
- ✅ Geração de PDF da inscrição
- ✅ Painel administrativo com filtros e busca
- ✅ Aprovar/Rejeitar inscrições
- ✅ Design responsivo (mobile + desktop)
- ✅ Tema escuro premium

## 📁 Estrutura do Projeto

```
governo crm/
├── client/          # Frontend React + Vite
│   ├── src/
│   │   ├── components/  # Componentes reutilizáveis
│   │   ├── context/     # AuthContext, ToastContext
│   │   ├── pages/       # Páginas da aplicação
│   │   ├── pdf/         # Template PDF
│   │   ├── services/    # API client (axios)
│   │   └── App.jsx      # Rotas e providers
│   └── package.json
├── server/          # Backend Node.js + Express
│   ├── config/      # Configuração do banco
│   ├── controllers/ # Lógica de negócio
│   ├── middleware/   # Auth, Admin, ErrorHandler
│   ├── models/      # Sequelize models
│   ├── routes/      # Endpoints da API
│   ├── seed.js      # Dados iniciais
│   └── index.js     # Entry point
└── README.md
```

## 🔗 API Endpoints

### Autenticação
- `POST /api/auth/register` — Cadastrar usuário
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Dados do usuário logado

### Inscrições
- `POST /api/inscricoes` — Criar inscrição
- `GET /api/inscricoes` — Listar inscrições
- `GET /api/inscricoes/stats` — Estatísticas (admin)
- `GET /api/inscricoes/:id` — Detalhes
- `PUT /api/inscricoes/:id` — Editar
- `PATCH /api/inscricoes/:id/status` — Aprovar/Rejeitar (admin)
- `DELETE /api/inscricoes/:id` — Excluir

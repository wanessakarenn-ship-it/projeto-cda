# 🚀 CDA 2026 — Sistema de Ciclo de Desempenho e Avaliação

O **CDA 2026** é uma plataforma corporativa premium no modelo SaaS voltada para a gestão de talentos, performance e avaliação de competências de colaboradores. Desenvolvido com tecnologias modernas, o sistema provê uma interface rápida, segura e de altíssima legibilidade para três perfis de usuários: Administradores, Gestores e Colaboradores.

---

## 🎨 Design System & Estética SaaS Premium
O projeto foi totalmente refatorado para adotar uma identidade clara, moderna e com alta legibilidade:
- **Tema Claro Premium**: Fundo minimalista em tons pastéis de cinza/azul (`#F4F6FB`), cards brancos estruturados e contraste elevado para evitar fadiga visual.
- **Matriz Nine Box Interativa**: Grade 3x3 de Potencial vs. Desempenho totalmente responsiva e colorida com tons pastéis semânticos.
- **Interface Responsiva**: Adaptada para desktops, tablets e dispositivos móveis.

---

## 🛠️ Tecnologias Utilizadas

### Frontend (`cda-frontend/`)
- **React** (v18)
- **Rsbuild** (Empacotador ultra-rápido para tempos de compilação em torno de 1s)
- **TailwindCSS** (Estilização utilitária moderna)
- **Lucide React** (Pacote de ícones minimalistas)
- **Axios** (Integração com a API do backend + interceptores de token)

### Backend (`cda-backend/`)
- **Node.js** com **TypeScript** e **Express**
- **Prisma ORM** (Modelagem de dados e sincronização ágil)
- **PostgreSQL** (Banco de dados relacional hospedado na nuvem via **Supabase**)
- **Bcryptjs** (Criptografia unidirecional para segurança de senhas)
- **JWT (JSON Web Token)** (Autenticação sem estado)

---

## 📂 Estrutura do Repositório
```text
├── cda-backend/       # Servidor Node.js + Express + Prisma ORM
├── cda-frontend/      # Aplicação Single Page Application (SPA) React + Rsbuild
└── docs/              # Documentações adicionais e manuais do sistema
```

---

## ⚙️ Configuração e Execução Local

### Pré-requisitos
- Node.js (v18 ou superior)
- Banco de dados PostgreSQL ativo (ex: Supabase)

---

### 1. Backend (`cda-backend`)

1. Entre na pasta do backend:
   ```bash
   cd cda-backend
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Crie um arquivo `.env` copiando o modelo de exemplo:
   ```bash
   cp .env.example .env
   ```
   *(No Windows PowerShell, use: `Copy-Item .env.example .env`)*
4. Abra o arquivo `.env` e insira suas credenciais do Supabase nas variáveis `DATABASE_URL` e `DIRECT_URL`.
5. Envie a modelagem de tabelas para o Supabase e gere os dados de testes:
   ```bash
   npm run prisma:push
    # Seed opcional: somente em banco descartável, conforme seção de segurança
   ```
6. Inicie a API de desenvolvimento:
   ```bash
   npm run dev
   ```
   *A API iniciará no endereço `http://localhost:3001`.*

---

### 2. Frontend (`cda-frontend`)

1. Entre na pasta do frontend:
   ```bash
   cd cda-frontend
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Crie o arquivo `.env`:
   ```bash
   cp .env.example .env
   ```
   *(No Windows PowerShell, use: `Copy-Item .env.example .env`)*
4. Certifique-se de que a variável aponta para a porta correta do backend:
   ```env
   PUBLIC_API_URL=http://localhost:3001/api
   ```
5. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
   *O site iniciará no endereço `http://localhost:3000`.*

---

## Contas de demonstração e segurança

O seed é destrutivo e deve ser usado exclusivamente em banco descartável de desenvolvimento. Configure NODE_ENV=development, CDA_ALLOW_DESTRUCTIVE_SEED=YES_RESET_DISPOSABLE_DATABASE e uma CDA_SEED_PASSWORD exclusiva. Nunca execute o seed em homologação ou produção.

Configure JWT_SECRET aleatório de pelo menos 32 bytes e CORS_ALLOWED_ORIGINS com origens exatas. Tokens anteriores à revisão de autenticação precisam ser renovados.

Consulte [o plano de evolução e critérios de homologação](docs/platform-foundation.md).

## 🔒 Boas Práticas de Segurança
- **Arquivos `.env`** locais estão listados no `.gitignore` e **nunca** devem ser commitados no histórico do Git.
- Mantenha sempre a sua senha de banco codificada de forma segura nas strings de conexão locais.
- Ao atualizar as credenciais no Supabase, lembre-se de refletir no seu arquivo local `.env`.



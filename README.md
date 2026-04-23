# 7ª Essência

Primeira versão pronta para divulgação, com:
- persistência real (posts, diário, testemunhos, conteúdo)
- fluxo de upgrade com aprovação manual no admin
- painel admin para membros, solicitações de upgrade, conteúdo e moderação
- player com áudio real a partir de URLs cadastradas no admin

## Requisitos
- Node.js 20+
- npm

## Rodar local
```bash
npm install
cd backend && npm install && cd ..
npm run dev
```

Web: `http://localhost:5173`  
API: `http://localhost:3001`

## Variáveis de ambiente

### Frontend (`.env` na raiz)
Copie de `.env.example`.

```env
VITE_API_URL=/api
```

### Backend (`backend/.env`)
Copie de `backend/.env.example`.

```env
PORT=3001
JWT_SECRET=troque-esta-chave-para-producao
ALLOWED_ORIGINS=https://7aessencia.com.br,https://www.7aessencia.com.br
```

### Porta web no Docker/Portainer
Por padrão o compose publica em `8080` para evitar conflito com outros serviços do host:

```env
WEB_PORT=8080
```

Se precisar, ajuste `WEB_PORT` nas variáveis da stack no Portainer.

## Build
```bash
npm run build
```

## Publicação em `7aessencia.com.br`
Recomendado servir frontend estático e proxy da API no mesmo domínio.

### Exemplo Nginx (resumo)
- `root` apontando para `dist/`
- `location /api` proxy para `http://127.0.0.1:3001`
- HTTPS com certificado válido

## Operação mínima
- Backup periódico do SQLite: `backend/data/essencia.db`
- `JWT_SECRET` forte em produção
- Alterar senha da conta admin padrão após primeiro acesso

## Conta admin inicial (somente primeiro acesso)
- Email: `admin@essencia.com`
- Senha: `admin123`

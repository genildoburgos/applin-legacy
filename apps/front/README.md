This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Debugging e Logs

Este projeto possui um sistema de logging centralizado (`src/lib/logger.ts`) que monitora requisições HTTP e processos internos.

### Como ativar em Produção

Para debugar o ambiente de produção sem afetar os usuários comuns, você pode ativar o modo debug localmente no seu navegador:

1. Abra o console do navegador (F12).
2. Execute o comando:
   ```javascript
   localStorage.setItem('APP_DEBUG', 'true'); window.location.reload();
   ```
3. O console passará a exibir detalhadamente todas as requisições (Payloads) e respostas (Data) da API, além de logs de fluxo.

Para desativar:
```javascript
localStorage.removeItem('APP_DEBUG'); window.location.reload();
```

### Configuração via Env

Você também pode ativar o modo debug globalmente (para todos os usuários) definindo a seguinte variável no seu `.env`:

```env
NEXT_PUBLIC_DEBUG_MODE=true
```

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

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

Este projeto possui um sistema de logging centralizado (`src/lib/logger.ts`) que monitora requisiÃ§Ãµes HTTP e processos internos.

### Como ativar em ProduÃ§Ã£o

Para debugar o ambiente de produÃ§Ã£o sem afetar os usuÃ¡rios comuns, vocÃª pode ativar o modo debug localmente no seu navegador:

1. Abra o console do navegador (F12).
2. Execute o comando:
   ```javascript
   localStorage.setItem('APP_DEBUG', 'true'); window.location.reload();
   ```
3. O console passarÃ¡ a exibir detalhadamente todas as requisiÃ§Ãµes (Payloads) e respostas (Data) da API, alÃ©m de logs de fluxo.

Para desativar:
```javascript
localStorage.removeItem('APP_DEBUG'); window.location.reload();
```

### ConfiguraÃ§Ã£o via Env

VocÃª tambÃ©m pode ativar o modo debug globalmente (para todos os usuÃ¡rios) definindo a seguinte variÃ¡vel no seu `.env`:

```env
NEXT_PUBLIC_DEBUG_MODE=true
```

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


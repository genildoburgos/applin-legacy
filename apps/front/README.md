# Frontend Applin (Next.js)

Interface visual do usuário do Applin, baseada no Next.js (App Router), projetada para ser um funil transacional sem cadastro.

---

## 1. Fluxo de Experiência do Usuário

- **`/canvas` (Rota Central):** É a tela única dividida onde a mágica acontece.
  - **Lado Esquerdo:** Formulário inteligente (`GuidedHeroForm`) com entrada de e-mail, upload de currículo (PDF/DOCX ou texto) e campo da vaga alvo.
  - **Lado Direito:** Prévia em tempo real (`ResumePreviewCanvas`) que exibe a renderização visual do currículo gerado pela IA.
- **Paywall Transacional:** Ao concluir a geração, a página mostra a análise ATS de compatibilidade borrada. O clique para destravar abre o modal de checkout do Mercado Pago.
- **`/pedido/[orderId]` (Página de Sucesso):** Tela exibida enquanto o webhook processa a liberação ou após a aprovação, permitindo baixar diretamente os arquivos DOCX, PDF e relatório completo.

---

## 2. Depuração e Debug no Console (Browser)

O frontend contém um sistema de interceptação de logs (`src/lib/logger.ts`) que facilita o debug das chamadas de API em ambientes de staging ou produção diretamente pelo navegador:

### Como Ativar Localmente no Navegador:
1. Pressione `F12` para abrir as Ferramentas de Desenvolvedor e acesse a aba **Console**.
2. Rode o comando a seguir para habilitar o modo de logs detalhado:
   ```javascript
   localStorage.setItem('APP_DEBUG', 'true'); window.location.reload();
   ```
3. A partir de agora, o console exibirá de forma estruturada e colorida todas as requisições enviadas e as respostas recebidas pela API.

### Como Desativar:
```javascript
localStorage.removeItem('APP_DEBUG'); window.location.reload();
```

---

## 3. Inicialização em Desenvolvimento

Para rodar o Next.js localmente:
```bash
# Instalar dependências
npm install

# Rodar servidor de desenvolvimento
npm run dev
```
O frontend estará acessível em `http://localhost:3001`.

---

## 4. Referências de Documentação
- **Documentação de Negócio do Micro-SaaS:** [docs/micro-saas.md](../../docs/micro-saas.md)
- **Terraform AWS Setup:** [docs/terraform_infra.md](../../docs/terraform_infra.md)

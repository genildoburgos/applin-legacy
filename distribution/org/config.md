# Configurações Globais de Distribuição de Conteúdo

Este arquivo centraliza as regras de redirecionamento e automação de direct (DM) para os posts do Applin. Os arquivos de planejamento semanais (`semana-XX.md`) e de ideias referenciam estes padrões.

---

## 🔗 Padrões de URL & UTM
Para qualquer link postado, utilize o domínio base:
* **Domínio Base:** `https://app.applin.com.br`

### Construtor de Links UTM
Todas as URLs enviadas por DM ou fixadas nos comentários seguem a regra:
`{Domínio Base}/{slug}?utm_source={source}&utm_medium={medium}&utm_campaign={post_id}-{trigger}`

* **`source` padrão:** `instagram` (Reels), `facebook` (FB Reels), `youtube` (Shorts) ou `tiktok`.
* **`medium` padrão:** `direct` (para respostas de automação via comentário) ou `comentario-fixado`.
* **`campaign` padrão:** `{post_id}-{trigger}` (ex: `s1v1-robo`).

---

## 💬 Modelos de CTA (Automação DM)
Para disparar a automação de envio de link, utilize a palavra-chave de ativação (`trigger`) indicada no vídeo com ferramentas como ManyChat.
* **Modelo Geral:** Ao comentar a palavra-chave, a automação envia a URL parametrizada no direct do usuário.

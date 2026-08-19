# Guia de Imagens e Prompts de Geração IA — Applin

Este guia documenta todas as ilustrações e ícones necessários para o fluxo mobile do Applin (carrossel de boas-vindas, cards de perguntas e banner de checkout). 

Este arquivo é somente um guia de assets e ilustrações, não uma especificação de produto. `Cabeçalho-1.pdf` é apenas referência visual não contratual; os arquivos Markdown de fluxo são a fonte oficial. Toda escolha deve continuar compreensível pelo texto: ícones e ilustrações são apoio visual e não devem carregar sozinhos o significado de uma opção.

---

## 🎨 Guia de Estilo Visual (Consistência & Transparência)

Para garantir que todas as imagens sejam facilmente integradas ao código sem problemas de fundo e mantenham um visual premium, siga as diretrizes abaixo:

1. **Fundo Transparente (PNG):** Todos os prompts agora contêm instruções explícitas de transparência e isolamento (`transparent background, PNG format, isolated, no shadows`).
2. **Minimalismo Extremo (Sem "Overengineering"):** Evitamos excesso de detalhes, reflexos complexos ou texturas pesadas. O foco é em formas limpas, simples e arredondadas.
3. **Nomes de Arquivo Padronizados:** Cada imagem possui um nome de arquivo em formato `snake_case` correspondente para facilitar a importação direta no código front-end.

> **Diretrizes de Estilo Comum (DALL-E 3 / Midjourney v6):**
> `"Ultra-minimalist 3D clay render, simple clean geometric shapes, soft pastel color palette (soft blue, warm yellow, muted green), smooth matte texture, isometric perspective, studio lighting, transparent background, PNG format, isolated object, no shadows, no background, no realistic human faces, no complex details."`

---

## 1. Carrossel de Boas-vindas (Onboarding)

### Slide 1: Comece do seu jeito
* **Nome do Arquivo:** `welcome_onboarding_resume.png`
* **Objetivo:** Simbolizar o currículo atual e a leitura automática.
* **Prompt de Geração:**
  ```text
  Ultra-minimalist 3D clay render of a single blank paper document sheet being scanned by a friendly glowing magnifying glass, soft blue and warm yellow accents, smooth matte texture, transparent background, PNG format, isolated, no shadows, no background --ar 1:1 --v 6.0
  ```

### Slide 2: Seus dados protegidos
* **Nome do Arquivo:** `welcome_onboarding_security.png`
* **Objetivo:** Reassegurar confidencialidade e privacidade.
* **Prompt de Geração:**
  ```text
  Ultra-minimalist 3D clay render of a document sheet protected inside a simple transparent glass dome shield, a small gold lock on the side, soft blue accents, transparent background, PNG format, isolated, no shadows, no background --ar 1:1 --v 6.0
  ```

### Slide 3: Você continua no controle
* **Nome do Arquivo:** `welcome_onboarding_control.png`
* **Objetivo:** Representar controle, edição e revisão ativa.
* **Prompt de Geração:**
  ```text
  Ultra-minimalist 3D clay render of a simple checklist clipboard with one giant toggle switch and two slider controls, soft pastel colors, transparent background, PNG format, isolated, no shadows, no background --ar 1:1 --v 6.0
  ```

### Slide 4: Feito para sua vaga
* **Nome do Arquivo:** `welcome_onboarding_target_job.png`
* **Objetivo:** Simbolizar adequação à vaga desejada.
* **Prompt de Geração:**
  ```text
  Ultra-minimalist 3D clay render of a clean target board with a single document sheet attached at the center bullseye, soft colors, career targeting concept, transparent background, PNG format, isolated, no shadows, no background --ar 1:1 --v 6.0
  ```

### Slide 5: Pagamento único
* **Nome do Arquivo:** `welcome_onboarding_payment.png`
* **Objetivo:** Ilustrar transação rápida e sem taxas recorrentes.
* **Prompt de Geração:**
  ```text
  Ultra-minimalist 3D clay render of a sleek credit card floating next to a gift box with a checkmark symbol, transparent background, PNG format, isolated, no shadows, no background --ar 1:1 --v 6.0
  ```

---

## 2. Cards de Resposta: Situação Profissional (Etapa 2)

Ícones pequenos minimalistas em formato PNG transparente para ilustrar as escolhas nos cards.

### Card A: "Estou trabalhando e quero mudar"
* **Nome do Arquivo:** `status_working_change.png`
* **Prompt de Geração:**
  ```text
  Ultra-minimalist 3D clay icon of a simple briefcase with an upward curved arrow, soft green and blue colors, transparent background, PNG format, isolated, no shadows --ar 1:1
  ```

### Card B: "Estou sem trabalho"
* **Nome do Arquivo:** `status_unemployed.png`
* **Prompt de Geração:**
  ```text
  Ultra-minimalist 3D clay icon of a magnifying glass scanning a clean sheet of paper, soft blue accents, transparent background, PNG format, isolated, no shadows --ar 1:1
  ```

### Card C: "Quero voltar ao mercado"
* **Nome do Arquivo:** `status_returning_market.png`
* **Prompt de Geração:**
  ```text
  Ultra-minimalist 3D clay icon of two simplified hands shaking in agreement, warm pastel colors, transparent background, PNG format, isolated, no shadows --ar 1:1
  ```

### Card D: "Estou procurando meu primeiro emprego"
* **Nome do Arquivo:** `status_first_job.png`
* **Prompt de Geração:**
  ```text
  Ultra-minimalist 3D clay icon of a simple toy rocket pointing upwards, soft orange and blue tones, transparent background, PNG format, isolated, no shadows --ar 1:1
  ```

### Card E: "Estou mudando de profissão"
* **Nome do Arquivo:** `status_career_transition.png`
* **Prompt de Geração:**
  ```text
  Ultra-minimalist 3D clay icon of a simple compass with a green needle pointing in a new direction, transparent background, PNG format, isolated, no shadows --ar 1:1
  ```

---

## 3. Cards de Resposta: Tipo de Experiência (Etapa 3)

### Card A: "Com carteira assinada"
* **Nome do Arquivo:** `experience_clt_formal.png`
* **Prompt de Geração:**
  ```text
  Ultra-minimalist 3D clay icon of a blue booklet document with a gold checkmark seal stamp on it, transparent background, PNG format, isolated, no shadows --ar 1:1
  ```

### Card B: "Por conta própria"
* **Nome do Arquivo:** `experience_self_employed.png`
* **Prompt de Geração:**
  ```text
  Ultra-minimalist 3D clay icon of a simple open laptop with a clean bar chart on screen, transparent background, PNG format, isolated, no shadows --ar 1:1
  ```

### Card C: "Fazendo bicos/serviços"
* **Nome do Arquivo:** `experience_gig_work.png`
* **Prompt de Geração:**
  ```text
  Ultra-minimalist 3D clay icon of a simple toolbox containing a single hammer, clean pastel colors, transparent background, PNG format, isolated, no shadows --ar 1:1
  ```

### Card D: "Um pouco de cada"
* **Nome do Arquivo:** `experience_mixed_background.png`
* **Prompt de Geração:**
  ```text
  Ultra-minimalist 3D clay icon of three overlapping geometric shapes (a circle, a triangle, and a square), pastel colors, transparent background, PNG format, isolated, no shadows --ar 1:1
  ```

### Card E: "Ainda não trabalhei nessa área"
* **Nome do Arquivo:** `experience_no_experience.png`
* **Prompt de Geração:**
  ```text
  Ultra-minimalist 3D clay icon of a simple lightbulb next to a blank sheet of paper, fresh starting concept, transparent background, PNG format, isolated, no shadows --ar 1:1
  ```

---

## 4. Banner do Kit de Candidatura (Checkout / Planos)

### Ilustração: Seu Kit Applin
* **Nome do Arquivo:** `checkout_kit_banner.png`
* **Objetivo:** Banner visual que sintetiza os entregáveis do kit de candidatura.
* **Prompt de Geração:**
  ```text
  Ultra-minimalist 3D clay render of a sleek open folder holding a clean printed resume, a cover letter sheet, and a small checklist card sliding out. Pastel green and blue color scheme, matte texture, transparent background, PNG format, isolated, no shadows, no background --ar 4:3 --v 6.0
  ```

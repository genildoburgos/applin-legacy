/**
 * Master Layout Engine — Template unificado de e-mail da Applin.
 *
 * 2 modos de exibição:
 *
 * PERSONAL_PLAIN — Para campanhas, recovery e lead capture.
 *   Sem logo, sem botões coloridos, CTA como link de texto.
 *   Assinatura humanizada ("— Genildo"). Garante entregabilidade
 *   na aba Principal do Gmail.
 *
 * BRANDED_TRANSACTIONAL — Para confirmações de pagamento, pedidos, entregas.
 *   Logo pequena alinhada à esquerda, container com borda fina,
 *   botões CTA sóbrios. Usado APENAS quando o usuário já pagou
 *   ou iniciou uma ação explícita (pedido, compra).
 *
 * ⚠️  NÃO use BRANDED_TRANSACTIONAL para e-mails de marketing/recovery.
 *     O Gmail classifica como Promoções qualquer e-mail com logo + botão
 *     quando o conteúdo tem intenção de venda.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type EmailLayoutMode = 'PERSONAL_PLAIN' | 'BRANDED_TRANSACTIONAL';

export interface MasterLayoutInput {
  /** Texto invisível exibido no preview do inbox (antes de abrir) */
  preheader?: string;
  /** Conteúdo HTML do corpo do e-mail */
  bodyContent: string;
  /** Explicação de por que o usuário está recebendo (footer) */
  footerExplanation: string;
  /** Modo de layout */
  layoutMode: EmailLayoutMode;
  /** URL de cancelamento de inscrição (obrigatório para marketing) */
  unsubscribeUrl?: string;
  /** Idioma para tradução do tagline do logo ('pt' | 'en' | 'es') */
  lang?: string;
}

// ---------------------------------------------------------------------------
// Constantes de Design System
// ---------------------------------------------------------------------------

const FONT_STACK = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const COLOR_TEXT = '#2d3748';
const COLOR_TEXT_SECONDARY = '#4a5568';
const COLOR_MUTED = '#718096';
const COLOR_BORDER = '#edf2f7';
const COLOR_FOOTER = '#a0aec0';
const COLOR_BRAND = '#d99a00';

// ---------------------------------------------------------------------------
// Layout Builder
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Logo tagline i18n
// ---------------------------------------------------------------------------

const LOGO_TAGLINES: Record<string, string> = {
  pt: 'currículos com IA',
  en: 'resumes with AI',
  es: 'currículums con IA',
};

const FOOTER_UNSUBSCRIBE_LABEL: Record<string, string> = {
  pt: 'Cancelar inscrição',
  en: 'Unsubscribe',
  es: 'Cancelar suscripción',
};

const FOOTER_PRIVACY_LABEL: Record<string, string> = {
  pt: 'Privacidade',
  en: 'Privacy',
  es: 'Privacidad',
};

const TEAM_LABEL: Record<string, string> = {
  pt: 'Equipe Applin',
  en: 'Applin Team',
  es: 'Equipo Applin',
};

export function buildMasterLayoutHtml(input: MasterLayoutInput): string {
  const { layoutMode, preheader, bodyContent, footerExplanation, unsubscribeUrl } = input;
  const lang = (input.lang === 'en' ? 'en' : input.lang === 'es' ? 'es' : 'pt') as 'pt' | 'en' | 'es';

  const tagline = LOGO_TAGLINES[lang];
  const unsubscribeLabel = FOOTER_UNSUBSCRIBE_LABEL[lang];
  const privacyLabel = FOOTER_PRIVACY_LABEL[lang];
  const teamLabel = TEAM_LABEL[lang];

  const preheaderBlock = preheader
    ? `<span style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${preheader}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</span>`
    : '';

  const unsubscribeLink = unsubscribeUrl
    ? `<a href="${unsubscribeUrl}" style="color: ${COLOR_FOOTER}; text-decoration: underline;">${unsubscribeLabel}</a>&nbsp;&middot;&nbsp;`
    : '';

  const footer = `
    <hr style="border: 0; border-top: 1px solid ${COLOR_BORDER}; margin: 32px 0 16px 0;">
    <div style="font-size: 11px; color: ${COLOR_FOOTER}; text-align: center; line-height: 1.8;">
      <p style="margin: 0 0 6px 0;">${footerExplanation}</p>
      <p style="margin: 0 0 6px 0;">
        ${unsubscribeLink}<a href="https://applin.com.br/privacidade" style="color: ${COLOR_FOOTER}; text-decoration: underline;">${privacyLabel}</a>
      </p>
      <p style="margin: 0; color: #cbd5e0;">&copy; ${new Date().getFullYear()} Applin</p>
    </div>
  `;

  if (layoutMode === 'PERSONAL_PLAIN') {
    // Sem logo, sem borda, sem background. Parece um email pessoal.
    return `
      <div style="font-family: ${FONT_STACK}; max-width: 600px; margin: 0 auto; color: ${COLOR_TEXT}; font-size: 15px; line-height: 1.6; padding: 24px;">
        ${preheaderBlock}
        ${bodyContent}
        ${footer}
      </div>
    `;
  }

  // BRANDED_TRANSACTIONAL — Logo icon + brand name + tagline as HTML text (i18n-aware)
  return `
    <div style="font-family: ${FONT_STACK}; max-width: 600px; margin: 0 auto; color: ${COLOR_TEXT}; font-size: 15px; line-height: 1.6; padding: 24px; border: 1px solid ${COLOR_BORDER}; border-radius: 8px;">
      ${preheaderBlock}
      <div style="margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid ${COLOR_BORDER};">
        <table cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">
          <tr>
            <td style="vertical-align: middle; padding-right: 8px;">
              <img src="https://applin.com.br/images/logo-icon.png" alt="Applin" height="32" width="32" style="height: 32px; width: 32px; border: 0; display: block;" />
            </td>
            <td style="vertical-align: middle;">
              <span style="font-size: 18px; font-weight: 700; color: ${COLOR_TEXT}; letter-spacing: -0.3px;">applin</span>
              <span style="font-size: 13px; color: ${COLOR_MUTED}; margin-left: 6px;">${tagline}</span>
            </td>
          </tr>
        </table>
      </div>
      ${bodyContent}
      <p style="font-size: 14px; color: ${COLOR_TEXT_SECONDARY}; margin-top: 32px; line-height: 1.8;">
        ${teamLabel}<br>
        <a href="mailto:suporte@applin.com.br" style="color: ${COLOR_MUTED}; text-decoration: none; font-size: 13px;">suporte@applin.com.br</a>
      </p>
      ${footer}
    </div>
  `;
}

// ---------------------------------------------------------------------------
// CTA Helpers — Padroniza botões/links conforme o modo
// ---------------------------------------------------------------------------

/**
 * Gera um CTA como link de texto simples (para PERSONAL_PLAIN).
 * Estilo "link azul padrão" — não aciona filtros de promoção.
 */
export function buildPlainCta(url: string, text: string): string {
  return `<p><a href="${url}" style="color: #1a0dab; text-decoration: underline;">${text}</a></p>`;
}

/**
 * Gera um CTA como botão sóbrio (para BRANDED_TRANSACTIONAL).
 * Cor brand discreta, sem gradiente, sem sombra.
 */
export function buildBrandedCta(url: string, text: string, variant: 'primary' | 'secondary' = 'primary'): string {
  if (variant === 'secondary') {
    return `
      <a href="${url}" style="display: inline-block; padding: 12px 24px; background-color: ${COLOR_TEXT_SECONDARY}; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 15px; margin: 4px;">
        ${text}
      </a>
    `;
  }
  return `
    <a href="${url}" style="display: inline-block; padding: 12px 24px; background-color: ${COLOR_BRAND}; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 15px; margin: 4px;">
      ${text}
    </a>
  `;
}

/**
 * Gera um bloco de assinatura humanizada (para PERSONAL_PLAIN).
 */
export function buildPersonalSignature(name: string = 'Genildo'): string {
  return `<p style="margin-top: 24px;">— ${name}<br><span style="color: ${COLOR_MUTED}; font-size: 13px;">Applin | suporte@applin.com.br</span></p>`;
}

// ---------------------------------------------------------------------------
// Helpers de conteúdo reutilizáveis
// ---------------------------------------------------------------------------

/** Escapa HTML para campos dinâmicos */
export function escapeHtml(text: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/** Cor do score baseada no valor */
export function getScoreColor(score: number): string {
  if (score >= 70) return '#48bb78';
  if (score >= 50) return '#ecc94b';
  return '#f56565';
}

/** Bloco de info de provedor de pagamento */
export function buildPaymentProviderNote(paymentUrl: string, lang: string = 'pt'): string {
  const isStripe = paymentUrl.includes('stripe.com');
  const provider = isStripe ? 'Stripe' : 'Mercado Pago';
  
  const texts = {
    pt: `Pagamento processado de forma segura pelo <strong>${provider}</strong>.`,
    en: `Payment processed securely by <strong>${provider}</strong>.`,
    es: `Pago procesado de forma segura por <strong>${provider}</strong>.`
  };
  
  const text = texts[lang as keyof typeof texts] || texts.pt;

  return `
    <p style="font-size: 13px; color: ${COLOR_MUTED}; margin: 16px 0; padding: 12px 16px; background-color: #f7fafc; border-radius: 6px;">
      ${text}
    </p>
  `;
}

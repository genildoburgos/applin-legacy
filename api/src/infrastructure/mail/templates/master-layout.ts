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
 *   Logo oficial alinhada à esquerda, container com borda fina,
 *   paleta oficial do Design System Applin (#112640, #d99a00, #51657e).
 *   Usado APENAS quando o usuário já pagou ou iniciou uma ação explícita.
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
  /** URL de cancelamento de inscrição (obrigatório para marketing/lead) */
  unsubscribeUrl?: string;
}

// ---------------------------------------------------------------------------
// Constantes de Design System (Sincronizadas com website/globals.css)
// ---------------------------------------------------------------------------

const FONT_STACK = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const COLOR_TEXT = '#112640'; // Navy Blue primário do Applin
const COLOR_TEXT_SECONDARY = '#51657e'; // Cinza azulado
const COLOR_MUTED = '#718096';
const COLOR_BORDER = '#edf2f7';
const COLOR_FOOTER = '#a0aec0';
const COLOR_BRAND = '#d99a00'; // Âmbar Oficial Applin
const COLOR_BRAND_DARK = '#b77900';
const COLOR_SURFACE_CARD = '#f8fafc';

// ---------------------------------------------------------------------------
// Layout Builder
// ---------------------------------------------------------------------------

export function buildMasterLayoutHtml(input: MasterLayoutInput): string {
  const { layoutMode, preheader, bodyContent, footerExplanation, unsubscribeUrl } = input;

  const preheaderBlock = preheader
    ? `<span style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escapeHtml(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</span>`
    : '';

  const unsubscribeLink = unsubscribeUrl
    ? `<a href="${unsubscribeUrl}" style="color: ${COLOR_FOOTER}; text-decoration: underline;">Cancelar inscrição</a>&nbsp;&middot;&nbsp;`
    : '';

  const footer = `
    <hr style="border: 0; border-top: 1px solid ${COLOR_BORDER}; margin: 32px 0 16px 0;">
    <div style="font-size: 11px; color: ${COLOR_FOOTER}; text-align: center; line-height: 1.8;">
      <p style="margin: 0 0 6px 0;">${footerExplanation}</p>
      <p style="margin: 0 0 6px 0;">
        ${unsubscribeLink}<a href="https://applin.com.br/privacidade" style="color: ${COLOR_FOOTER}; text-decoration: underline;">Privacidade</a>
      </p>
      <p style="margin: 0; color: #cbd5e0;">&copy; ${new Date().getFullYear()} Applin</p>
    </div>
  `;

  if (layoutMode === 'PERSONAL_PLAIN') {
    // Sem logo, sem borda, sem background. Parece um email pessoal autêntico.
    return `
      <div style="font-family: ${FONT_STACK}; max-width: 600px; margin: 0 auto; color: ${COLOR_TEXT}; font-size: 15px; line-height: 1.6; padding: 24px;">
        ${preheaderBlock}
        ${bodyContent}
        ${footer}
      </div>
    `;
  }

  // BRANDED_TRANSACTIONAL — Logo icon oficial + brand name + tagline
  return `
    <div style="font-family: ${FONT_STACK}; max-width: 600px; margin: 0 auto; color: ${COLOR_TEXT}; font-size: 15px; line-height: 1.6; padding: 24px; border: 1px solid ${COLOR_BORDER}; border-radius: 8px; background-color: #ffffff;">
      ${preheaderBlock}
      <div style="margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid ${COLOR_BORDER};">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">
          <tr>
            <td style="vertical-align: middle; padding-right: 10px;">
              <img src="https://applin.com.br/images/logo-icon.png" alt="Applin" height="34" width="34" style="height: 34px; width: 34px; border: 0; display: block; border-radius: 8px;" />
            </td>
            <td style="vertical-align: middle;">
              <span style="font-size: 20px; font-weight: 700; color: ${COLOR_TEXT}; letter-spacing: -0.4px;">applin</span>
              <span style="font-size: 13px; color: ${COLOR_MUTED}; margin-left: 6px;">currículos com IA</span>
            </td>
          </tr>
        </table>
      </div>
      ${bodyContent}
      <p style="font-size: 14px; color: ${COLOR_TEXT_SECONDARY}; margin-top: 32px; line-height: 1.8;">
        <strong style="color: ${COLOR_TEXT};">Equipe Applin</strong><br>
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
  return `<p><a href="${url}" style="color: #1a0dab; text-decoration: underline; font-weight: 500;">${text}</a></p>`;
}

/**
 * Gera um CTA como botão sóbrio com tokens oficiais da marca.
 */
export function buildBrandedCta(url: string, text: string, variant: 'primary' | 'secondary' = 'primary'): string {
  if (variant === 'secondary') {
    return `
      <a href="${url}" style="display: inline-block; padding: 12px 24px; background-color: ${COLOR_TEXT}; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 14px; margin: 4px; border: 1px solid ${COLOR_TEXT};">
        ${text}
      </a>
    `;
  }
  return `
    <a href="${url}" style="display: inline-block; padding: 12px 24px; background-color: ${COLOR_BRAND}; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 14px; margin: 4px; border: 1px solid ${COLOR_BRAND_DARK};">
      ${text}
    </a>
  `;
}

/**
 * Gera um bloco de assinatura humanizada (para PERSONAL_PLAIN).
 */
export function buildPersonalSignature(name: string = 'Genildo'): string {
  return `<p style="margin-top: 24px; color: ${COLOR_TEXT};">— ${name}<br><span style="color: ${COLOR_MUTED}; font-size: 13px;">Applin | suporte@applin.com.br</span></p>`;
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

/** Cor do score baseada nos tokens semânticos do website */
export function getScoreColor(score: number): string {
  if (score >= 70) return '#16a34a'; // --success
  if (score >= 50) return '#d99a00'; // --warning
  return '#e11d48'; // --destructive
}

/** Bloco de info de provedor de pagamento com selo oficial */
export function buildPaymentProviderNote(_paymentUrl?: string): string {
  return `
    <div style="margin: 20px 0; padding: 12px 16px; background-color: ${COLOR_SURFACE_CARD}; border: 1px solid ${COLOR_BORDER}; border-radius: 6px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width: 100%;">
        <tr>
          <td style="vertical-align: middle; font-size: 13px; color: ${COLOR_TEXT_SECONDARY}; line-height: 1.5;">
            Pagamento processado com segurança via <strong>Mercado Pago</strong> (criptografia de ponta a ponta).
          </td>
        </tr>
      </table>
    </div>
  `;
}

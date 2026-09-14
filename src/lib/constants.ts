/**
 * Constantes globais da aplicação.
 * Centralizadas para evitar URLs/strings duplicadas e facilitar manutenção.
 */

/** Link de suporte via WhatsApp — espelha `supportUrl` da configuração do Applin */
export const SUPPORT_WHATSAPP_URL = 'https://wa.me/558796561296';

export type WhatsAppSource = 'header' | 'hero' | 'services' | 'article' | 'checkout' | 'footer' | 'floating' | 'final_cta';

export function getWhatsAppUrl(source: WhatsAppSource, message?: string): string {
  const defaultMessage = 'Ola! Gostaria de falar com a Applin pelo WhatsApp.';
  return `${SUPPORT_WHATSAPP_URL}?source=${source}&text=${encodeURIComponent(message ?? defaultMessage)}`;
}

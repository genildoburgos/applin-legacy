import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import { SUPPORT_WHATSAPP_URL, SUPPORT_EMAIL } from '@/lib/constants';
import type { RouteUiLanguage } from '@/lib/seo/route-locale';

interface SupportChannel {
  type: 'whatsapp' | 'email';
  link: string;
  label: string;
}

export function useSupportChannel(locale?: RouteUiLanguage): SupportChannel {
  const { i18n } = useSafeTranslation();
  const language = locale ?? i18n.language;

  if (language && language.startsWith('en')) {
    return {
      type: 'email',
      link: `mailto:${SUPPORT_EMAIL}`,
      label: 'E-mail',
    };
  }

  // pt or es -> whatsapp
  return {
    type: 'whatsapp',
    link: SUPPORT_WHATSAPP_URL,
    label: 'WhatsApp',
  };
}

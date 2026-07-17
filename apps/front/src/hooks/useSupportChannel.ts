import { useTranslation } from 'react-i18next';
import { SUPPORT_WHATSAPP_URL, SUPPORT_EMAIL } from '@/lib/constants';

interface SupportChannel {
  type: 'whatsapp' | 'email';
  link: string;
  label: string;
}

export function useSupportChannel(): SupportChannel {
  const { i18n } = useTranslation();

  if (i18n.language && i18n.language.startsWith('en')) {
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
